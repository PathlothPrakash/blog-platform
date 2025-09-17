const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

// create post
router.post('/', auth, async (req,res)=>{
  const {title,content,tags,imageUrl} = req.body;
  try{
    const post = new Post({author:req.user.id,title,content,tags, imageUrl});
    await post.save();
    res.json(post);
  }catch(err){console.error(err);res.status(500).send('Server error');}
});

// edit post
router.put('/:id', auth, async(req,res)=>{
  try{
    const post = await Post.findById(req.params.id);
    if(!post) return res.status(404).json({message:'Not found'});
    if(post.author.toString() !== req.user.id) return res.status(403).json({message:'Forbidden'});
    const {title,content,tags,imageUrl} = req.body;
    post.title = title ?? post.title;
    post.content = content ?? post.content;
    post.tags = tags ?? post.tags;
    post.imageUrl = imageUrl ?? post.imageUrl;
    await post.save();
    res.json(post);
  }catch(err){console.error(err);res.status(500).send('Server error');}
});

// delete post
router.delete('/:id', auth, async(req,res)=>{
  try{
    const post = await Post.findById(req.params.id);
    if(!post) return res.status(404).json({message:'Not found'});
    if(post.author.toString() !== req.user.id) return res.status(403).json({message:'Forbidden'});
    await post.remove();
    res.json({message:'Deleted'});
  }catch(err){console.error(err);res.status(500).send('Server error');}
});

// list posts with pagination and search
router.get('/', async (req,res)=>{
  try{
    const {page=1,limit=10,q,tag} = req.query;
    const filter = {};
    if(q) filter.title = { $regex: q, $options: 'i' };
    if(tag) filter.tags = tag;
    const posts = await Post.find(filter).populate('author','name avatarUrl').sort({createdAt:-1})
      .skip((page-1)*limit).limit(Number(limit));
    const total = await Post.countDocuments(filter);
    res.json({posts,total,page: Number(page),limit: Number(limit)});
  }catch(err){console.error(err);res.status(500).send('Server error');}
});

// get single post
router.get('/:id', async(req,res)=>{
  try{
    const post = await Post.findById(req.params.id).populate('author','name avatarUrl').populate({path:'comments', populate:{path:'author', select:'name avatarUrl'}});
    if(!post) return res.status(404).json({message:'Not found'});
    res.json(post);
  }catch(err){console.error(err);res.status(500).send('Server error');}
});

// like/unlike
router.post('/:id/like', auth, async(req,res)=>{
  try{
    const post = await Post.findById(req.params.id);
    if(!post) return res.status(404).json({message:'Not found'});
    const idx = post.likes.indexOf(req.user.id);
    if(idx === -1) post.likes.push(req.user.id); else post.likes.splice(idx,1);
    await post.save();
    res.json({likes: post.likes.length});
  }catch(err){console.error(err);res.status(500).send('Server error');}
});

// comment
router.post('/:id/comment', auth, async(req,res)=>{
  try{
    const post = await Post.findById(req.params.id);
    if(!post) return res.status(404).json({message:'Not found'});
    const comment = new Comment({post:post.id, author:req.user.id, content:req.body.content});
    await comment.save();
    post.comments.push(comment.id);
    await post.save();
    res.json(comment);
  }catch(err){console.error(err);res.status(500).send('Server error');}
});

module.exports = router;

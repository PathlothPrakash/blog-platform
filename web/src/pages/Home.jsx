import React, {useEffect, useState} from 'react';
import axios from 'axios';
export default function Home(){
  const [posts,setPosts] = useState([]);
  useEffect(()=>{ axios.get('http://localhost:4000/api/posts').then(r=>setPosts(r.data.posts)).catch(e=>console.error(e)); },[]);
  return <div>
    <h2>Feed</h2>
    {posts.map(p=> <article key={p._id}><h3>{p.title}</h3><p>by {p.author?.name}</p></article>)}
  </div>;
}

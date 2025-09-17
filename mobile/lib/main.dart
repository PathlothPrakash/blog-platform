import 'package:flutter/material.dart';
import 'package:get/get.dart';
void main() { runApp(GetMaterialApp(home: Home())); }
class Home extends StatelessWidget {
  @override
  Widget build(context) {
    return Scaffold(
      appBar: AppBar(title: Text('Blog Platform (Mobile)')),
      body: Center(child: Text('Home Feed - connect to API at http://localhost:4000/api')),
    );
  }
}

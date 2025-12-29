import 'package:flutter/material.dart';
import 'screens/login_screen.dart';

void main() {
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false, // Hilangkan pita 'Debug' di pojok
      title: 'Dapur Mama Wiwit',
      theme: ThemeData(primarySwatch: Colors.orange, useMaterial3: true),
      home: const LoginScreen(), // Set halaman awal ke LoginScreen
    );
  }
}

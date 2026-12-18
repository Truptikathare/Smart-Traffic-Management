SMARTFLOW - SMART TRAFFIC MANAGEMENT AND ROUTE OPTIMIZATION
============================================================

WHAT IS INCLUDED
- index.html: website structure
- style.css: responsive dashboard design
- app.js: browser interactions and API requests
- algorithms.cpp: C++ DAA algorithms
- server.js: local Node.js server that compiles and runs the C++ backend

REQUIREMENTS
1. Node.js (LTS)
2. A C++17 compiler:
   - Windows: MinGW-w64 g++ added to PATH
   - Ubuntu/Linux: g++ (install with: sudo apt update && sudo apt install g++)
3. A terminal / command prompt

HOW TO RUN ON WINDOWS
1. Extract the ZIP folder.
2. Open the folder in VS Code.
3. Open Terminal > New Terminal.
4. Check installation:
      node --version
      g++ --version
5. Run:
      node server.js
6. Open this address in your browser:
      http://localhost:3000

HOW TO RUN ON UBUNTU
1. Open a terminal in the extracted folder.
2. Install tools if needed:
      sudo apt update
      sudo apt install nodejs npm g++
3. Run:
      node server.js
4. Open:
      http://localhost:3000

IMPORTANT
- Keep the terminal running while using the website.
- Do not open index.html directly; open http://localhost:3000.
- The first server start compiles algorithms.cpp automatically.
- If "g++ not found" appears, install/configure the C++ compiler.
- This is a simulated road network with six junctions (A-F) and nine roads.
- Travel time is weighted by congestion: base time * (1 + density/100).
- The dashboard is a DAA demonstration, not a live city traffic feed.

ALGORITHMS
1. Dijkstra with a min-priority queue: shortest weighted travel-time route.
2. Greedy allocation: allocate a fixed signal cycle proportionally to traffic demand.
3. Merge Sort: rank roads by traffic density.
4. Backtracking: generate possible non-adjacent signal approach combinations.

DATA STRUCTURES
Adjacency list graph, min heap / priority queue, arrays, vectors, recursion.

ACADEMIC NOTE
The benchmark screen measures actual local C++ execution time for the implemented
operations. Small input sizes may produce 0 microseconds due to timer resolution.
The backtracking example is a simplified phase-combination demonstration; a
real junction controller requires a full conflict matrix and safety validation.

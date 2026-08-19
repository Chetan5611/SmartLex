# 📚 SmartLex — Smart Dictionary with Data Structure Visualization

> A full-stack intelligent dictionary application built as a **4th Semester Data Structures project**.  
> Features a C++ backend HTTP server powered entirely by classic data structures, paired with a modern React + Vite frontend.

---

## 🧠 Project Overview

SmartLex is not just a dictionary — it's a live demonstration of how fundamental data structures solve real-world problems. Every feature in the app maps directly to a data structure:

| Feature | Data Structure Used |
|---|---|
| Word search & storage | **AVL Tree** (self-balancing BST) |
| Autocomplete suggestions | **AVL prefix traversal** |
| Spell correction (edit distance) | **Dynamic Programming** |
| Keyboard typo correction | **Adjacency Map** (QWERTY layout) |
| Back / Forward navigation | **Stack** (linked list) |
| Recent search history | **Circular Queue** |
| Fast repeated lookups | **LRU Cache** (Doubly Linked List + Hash Map) |
| Trending words | **Max-Heap** |
| Word relationship explorer | **Graph** (Adjacency List) + **BFS** |

---

## 🏗️ Architecture

```
smartLex/
├── backend/                  # C++ HTTP server
│   ├── server_simple.cpp     # Main server entry point & all API handlers
│   ├── avl.h / avl.cpp       # AVL Tree (core dictionary engine)
│   ├── history.h             # Stack + Circular Queue (navigation & history)
│   ├── lrucache.h            # LRU Cache (fast repeated lookups)
│   ├── maxheap.h             # Max-Heap (trending words)
│   ├── graph.h               # Synonym Graph + BFS (word explorer)
│   └── data/
│       └── dictionary.txt    # Pipe-delimited word database
│
└── smartlex-ui/              # React + Vite frontend
    └── src/
        ├── App.jsx           # Main app shell & routing
        ├── components/
        │   ├── SearchPanel.jsx       # Search bar with autocomplete
        │   ├── WordCard.jsx          # Word definition display
        │   ├── TypoAlert.jsx         # "Did you mean?" suggestions
        │   ├── HistoryPanel.jsx      # Recent searches + back/forward
        │   ├── CachePanel.jsx        # LRU Cache visualizer
        │   ├── TrendingPanel.jsx     # Trending words (Max-Heap)
        │   ├── GraphPanel.jsx        # Synonym/Antonym graph explorer
        │   ├── VisualizerPanel.jsx   # AVL traversal path visualizer
        │   └── AddWordPanel.jsx      # Add new words to the dictionary
        └── index.css / App.css       # Global styles
```

---

## ⚙️ Backend — C++ HTTP Server

The backend is a **raw Winsock2 HTTP server** (no frameworks) that listens on `http://localhost:18080`.

### How to Build & Run

```bash
# Navigate to the backend directory
cd backend

# Compile with g++ (MinGW on Windows)
g++ server_simple.cpp avl.cpp -o server_simple.exe -lws2_32

# Run the server
./server_simple.exe
```

> **Requirements:** MinGW / g++ with Winsock2 support (`-lws2_32` flag).

---

## 🌐 API Endpoints

All endpoints return JSON. CORS is enabled for all origins.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/search?q=<word>` | Search for a word. Returns definition, synonyms, antonyms, AVL traversal path, and cache stats. |
| `GET` | `/suggest?q=<prefix>` | Prefix autocomplete (top 5 matches from AVL tree). |
| `GET` | `/confirm?q=<word>` | Increment search frequency of a confirmed suggestion. |
| `GET` | `/history` | Returns the last 10 recent searches from the Circular Queue. |
| `GET` | `/back` | Navigate back (pops from back Stack, pushes to forward Stack). |
| `GET` | `/forward` | Navigate forward (pops from forward Stack, pushes to back Stack). |
| `GET` | `/trending` | Returns top 5 most searched words via Max-Heap extraction. |
| `GET` | `/cache` | Returns current LRU Cache state (MRU → LRU order, hit/miss stats). |
| `GET` | `/explore?q=<word>&depth=<1-3>` | BFS traversal on the Synonym Graph for `depth` degrees of separation. |
| `POST` | `/addword` | Add a new word to the AVL tree and persist it to `dictionary.txt`. |

### Example Request & Response

**`GET /search?q=happy`**
```json
{
  "found": true,
  "word": "happy",
  "meaning": "feeling or showing pleasure or contentment",
  "synonyms": "joyful, cheerful, content",
  "antonyms": "sad, unhappy",
  "partOfSpeech": "adjective",
  "frequency": 3,
  "traversal_path": ["make", "go", "good", "great", "happy"],
  "cacheHit": false,
  "cacheStats": { "hits": 4, "misses": 7 },
  "canGoBack": true,
  "canGoForward": false
}
```

---

## 🔬 Data Structures — Deep Dive

### 1. AVL Tree (`avl.h` / `avl.cpp`)
The entire dictionary is stored in a self-balancing AVL tree, loaded from `data/dictionary.txt` at startup.

- **Insert:** O(log n) with automatic rotations (LL, RR, LR, RL)
- **Search:** O(log n) — also records the traversal path for visualization
- **Prefix Search:** Recursive traversal to find all words with a given prefix
- **Spell Correct:** Levenshtein edit distance (DP) — suggests words with distance ≤ 2
- **Keyboard Correct:** Replaces each character with adjacent QWERTY keys and checks the AVL tree
- **Frequency Ranking:** Each node stores a `frequency` counter that increments on every search

### 2. LRU Cache (`lrucache.h`)
Implemented as a **Doubly Linked List + `std::map`** for O(1) get/put/evict.

- **Capacity:** 5 words
- **Cache Hit:** Returns data instantly, bypasses AVL traversal
- **Cache Miss:** Falls through to AVL tree, then caches the result
- **Eviction:** Least recently used word is automatically removed when full

### 3. Stack (`history.h`)
Two linked-list stacks (`backStack` and `forwardStack`) power the back/forward navigation — exactly how a browser works.

- **Back:** Pop from `backStack` → push current to `forwardStack`
- **Forward:** Pop from `forwardStack` → push current to `backStack`
- All operations: O(1)

### 4. Circular Queue (`history.h`)
An array-based circular queue stores the last **10 recent searches** with automatic deduplication (if a word is searched again, it moves to the front).

- **Enqueue:** O(n) for dedup, O(1) for insertion
- **Overflow:** Automatically overwrites the oldest entry

### 5. Max-Heap (`maxheap.h`)
Used for the **Trending Words** feature. On each `/trending` request:
1. An in-order traversal of the AVL tree collects all words with `frequency > 0` — O(n)
2. A Max-Heap is built from the collected list — O(n) (bottom-up)
3. The top 5 words are extracted — O(k log n)

### 6. Synonym Graph (`graph.h`)
An **Adjacency List** graph (`std::map<string, vector<Edge>>`) built from the dictionary at startup.

- Each dictionary word is a **vertex**
- An **edge** is added between two words if one is listed as a synonym/antonym of the other *and both words exist in the dictionary*
- **BFS** (`/explore` endpoint) discovers related words at increasing degrees of separation (depth 1–3)

---

## 🖥️ Frontend — React + Vite

### Setup & Run

```bash
# Navigate to frontend directory
cd smartlex-ui

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173` (default Vite port).

> **Note:** The C++ backend server must be running on port `18080` before using the frontend.

### Frontend Components

| Component | Functionality |
|---|---|
| `SearchPanel` | Search bar with live autocomplete dropdown (calls `/suggest`) |
| `WordCard` | Displays word definition, part of speech, synonyms, antonyms |
| `TypoAlert` | Shows "Did you mean?" suggestions when a word is not found |
| `HistoryPanel` | Recent search list + back/forward navigation buttons |
| `CachePanel` | Live LRU Cache visualizer — shows MRU/LRU order and hit/miss ratio |
| `TrendingPanel` | Top 5 most searched words with frequency bars (Max-Heap result) |
| `GraphPanel` | Interactive word relationship explorer using BFS on the Synonym Graph |
| `VisualizerPanel` | Visual representation of the AVL traversal path for the last search |
| `AddWordPanel` | Form to add a new word — persists to `dictionary.txt` via POST `/addword` |

---

## 📁 Dictionary File Format

Words are stored in `backend/data/dictionary.txt` as pipe-delimited records:

```
word|meaning|synonyms|antonyms|partOfSpeech|frequency
```

**Example:**
```
happy|feeling or showing pleasure or contentment|joyful,cheerful,content|sad,unhappy|adjective|0
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend Language | C++ (C++11) |
| Networking | Winsock2 (Windows) |
| Frontend Framework | React 18 |
| Frontend Bundler | Vite |
| Styling | Vanilla CSS |
| Build Tool | g++ / MinGW |

---

## 👨‍💻 Author

**Chetan** — 4th Semester, Data Structures Project  
Repository: [Chetan5611/SmartLex](https://github.com/Chetan5611/SmartLex)

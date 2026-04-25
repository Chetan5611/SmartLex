#define _WIN32_WINNT 0x0A00
#define WIN32_LEAN_AND_MEAN
#include <winsock2.h>
#include <ws2tcpip.h>

#include <iostream>
#include <vector>
#include <set>
#include <unordered_set>
#include <string>
#include <sstream>
#include <cstring>
#include "avl.h"
#include "history.h"
#include "maxheap.h"
#include "lrucache.h"
#include "graph.h"

using namespace std;

// ========== GLOBAL HISTORY STATE ==========
Stack backStack;        // Stack for "Go Back" navigation
Stack forwardStack;     // Stack for "Go Forward" navigation
CircularQueue recentSearches(10);  // Circular Queue: last 10 searches
string currentWord = "";           // Currently viewed word

// ========== GLOBAL LRU CACHE ==========
LRUCache wordCache(5);  // LRU Cache: stores last 5 searched words for O(1) retrieval

// ========== GLOBAL SYNONYM GRAPH ==========
SynonymGraph wordGraph;  // Graph: adjacency list for synonym/antonym relationships

// Helper to escape JSON strings safely
string escapeJSON(const string& s) {
    string result;
    for (size_t i = 0; i < s.size(); i++) {
        char c = s[i];
        if (c == '"') result += "\\\"";
        else if (c == '\\') result += "\\\\";
        else if (c == '\b') result += "\\b";
        else if (c == '\f') result += "\\f";
        else if (c == '\n') result += "\\n";
        else if (c == '\r') result += "\\r";
        else if (c == '\t') result += "\\t";
        else result += c;
    }
    return result;
}

// URL decode helper
string urlDecode(const string& s) {
    string result;
    for (size_t i = 0; i < s.size(); i++) {
        if (s[i] == '%' && i + 2 < s.size()) {
            int val;
            sscanf(s.substr(i + 1, 2).c_str(), "%x", &val);
            result += (char)val;
            i += 2;
        } else if (s[i] == '+') {
            result += ' ';
        } else {
            result += s[i];
        }
    }
    return result;
}

// Extract query parameter value from URL
string getParam(const string& url, const string& key) {
    string search = key + "=";
    size_t pos = url.find(search);
    if (pos == string::npos) return "";
    pos += search.length();
    size_t end = url.find('&', pos);
    if (end == string::npos) end = url.length();
    return urlDecode(url.substr(pos, end - pos));
}

// Extract the path from the request URL (before '?')
string getPath(const string& url) {
    size_t pos = url.find('?');
    if (pos == string::npos) return url;
    return url.substr(0, pos);
}

// Extract JSON body from HTTP request
string getPostBody(const string& request) {
    size_t bodyStart = request.find("\r\n\r\n");
    if (bodyStart == string::npos) return "";
    return request.substr(bodyStart + 4);
}

// Extract a JSON string value by key (simple parser for flat JSON)
string getJSONValue(const string& json, const string& key) {
    string search = "\"" + key + "\"";
    size_t pos = json.find(search);
    if (pos == string::npos) return "";
    pos = json.find(':', pos);
    if (pos == string::npos) return "";
    pos++;
    while (pos < json.size() && json[pos] == ' ') pos++;
    if (pos >= json.size()) return "";
    if (json[pos] == '"') {
        pos++;
        string result;
        while (pos < json.size() && json[pos] != '"') {
            if (json[pos] == '\\' && pos + 1 < json.size()) {
                pos++;
            }
            result += json[pos];
            pos++;
        }
        return result;
    }
    return "";
}

// Build HTTP response
string buildResponse(int statusCode, const string& body) {
    ostringstream oss;
    oss << "HTTP/1.1 " << statusCode << " OK\r\n";
    oss << "Content-Type: application/json\r\n";
    oss << "Access-Control-Allow-Origin: *\r\n";
    oss << "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n";
    oss << "Access-Control-Allow-Headers: Content-Type\r\n";
    oss << "Content-Length: " << body.length() << "\r\n";
    oss << "Connection: close\r\n";
    oss << "\r\n";
    oss << body;
    return oss.str();
}

// Handle /suggest endpoint
string handleSuggest(AVLNode* root, const string& url) {
    string q = getParam(url, "q");
    if (q.empty()) return buildResponse(200, "[]");

    vector<string> results;
    prefixSearch(root, q, results, 5);

    string json = "[";
    for (size_t i = 0; i < results.size(); i++) {
        json += "\"" + escapeJSON(results[i]) + "\"";
        if (i != results.size() - 1) json += ",";
    }
    json += "]";

    return buildResponse(200, json);
}

// Handle /search endpoint (WITH HISTORY + LRU CACHE!)
string handleSearch(AVLNode* root, const string& url) {
    string q = getParam(url, "q");
    if (q.empty()) {
        return buildResponse(200, "{\"error\":\"No query provided\"}");
    }

    // ===== HISTORY: Update stacks on new search =====
    if (!currentWord.empty() && currentWord != q) {
        backStack.push(currentWord);
        forwardStack.clear();
    }
    currentWord = q;
    recentSearches.enqueue(q);
    // ================================================

    // ===== LRU CACHE: Check cache first — O(1) =====
    WordCacheData cached;
    bool cacheHit = wordCache.get(q, cached);

    if (cacheHit) {
        // CACHE HIT! Return cached data without AVL traversal
        // Still show a "cached" traversal path for visualization
        string json = "{";
        json += "\"found\": true,";
        json += "\"word\": \"" + escapeJSON(cached.word) + "\",";
        json += "\"meaning\": \"" + escapeJSON(cached.meaning) + "\",";
        json += "\"synonyms\": \"" + escapeJSON(cached.synonyms) + "\",";
        json += "\"antonyms\": \"" + escapeJSON(cached.antonyms) + "\",";
        json += "\"partOfSpeech\": \"" + escapeJSON(cached.partOfSpeech) + "\",";
        json += "\"frequency\": " + to_string(cached.frequency) + ",";
        json += "\"traversal_path\": [],";
        json += "\"cacheHit\": true,";
        json += "\"cacheStats\": {";
        json += "\"hits\": " + to_string(wordCache.getHits()) + ",";
        json += "\"misses\": " + to_string(wordCache.getMisses());
        json += "},";
        json += "\"canGoBack\": " + string(backStack.isEmpty() ? "false" : "true") + ",";
        json += "\"canGoForward\": " + string(forwardStack.isEmpty() ? "false" : "true");
        json += "}";
        return buildResponse(200, json);
    }
    // ===== CACHE MISS — Fall through to AVL search =====

    // Track the AVL traversal path
    vector<string> path;
    AVLNode* result = searchWithPath(root, q, path);

    // Format the path into a JSON array
    string pathJson = "[";
    for (size_t i = 0; i < path.size(); i++) {
        pathJson += "\"" + escapeJSON(path[i]) + "\"";
        if (i != path.size() - 1) pathJson += ",";
    }
    pathJson += "]";

    if (result != NULL) {
        result->frequency++;

        // Cache the result for future O(1) lookups
        wordCache.put(q, WordCacheData(
            result->word, result->meaning, result->synonyms,
            result->antonyms, result->partOfSpeech, result->frequency
        ));

        string json = "{";
        json += "\"found\": true,";
        json += "\"word\": \"" + escapeJSON(result->word) + "\",";
        json += "\"meaning\": \"" + escapeJSON(result->meaning) + "\",";
        json += "\"synonyms\": \"" + escapeJSON(result->synonyms) + "\",";
        json += "\"antonyms\": \"" + escapeJSON(result->antonyms) + "\",";
        json += "\"partOfSpeech\": \"" + escapeJSON(result->partOfSpeech) + "\",";
        json += "\"frequency\": " + to_string(result->frequency) + ",";
        json += "\"traversal_path\": " + pathJson + ",";
        json += "\"cacheHit\": false,";
        json += "\"cacheStats\": {";
        json += "\"hits\": " + to_string(wordCache.getHits()) + ",";
        json += "\"misses\": " + to_string(wordCache.getMisses());
        json += "},";
        json += "\"canGoBack\": " + string(backStack.isEmpty() ? "false" : "true") + ",";
        json += "\"canGoForward\": " + string(forwardStack.isEmpty() ? "false" : "true");
        json += "}";
        return buildResponse(200, json);
    } else {
        // Word NOT found - run typo correction
        unordered_set<string> unique;
        vector<string> suggestions;

        set<string> keyboardResults;
        keyboardCorrect(root, q, keyboardResults);
        for (set<string>::iterator it = keyboardResults.begin(); it != keyboardResults.end(); ++it) {
            unique.insert(*it);
            suggestions.push_back(*it);
        }

        vector<string> fallback;
        spellCorrect(root, q, fallback);
        for (size_t i = 0; i < fallback.size(); i++) {
            if (unique.find(fallback[i]) == unique.end())
                suggestions.push_back(fallback[i]);
        }

        string json = "{";
        json += "\"found\": false,";
        json += "\"traversal_path\": " + pathJson + ",";
        json += "\"cacheHit\": false,";
        json += "\"cacheStats\": {";
        json += "\"hits\": " + to_string(wordCache.getHits()) + ",";
        json += "\"misses\": " + to_string(wordCache.getMisses());
        json += "},";
        json += "\"canGoBack\": " + string(backStack.isEmpty() ? "false" : "true") + ",";
        json += "\"canGoForward\": " + string(forwardStack.isEmpty() ? "false" : "true") + ",";
        json += "\"suggestions\": [";

        if (!suggestions.empty()) {
            rankByFrequency(root, suggestions);
            for (size_t i = 0; i < suggestions.size(); i++) {
                json += "\"" + escapeJSON(suggestions[i]) + "\"";
                if (i != suggestions.size() - 1) json += ",";
            }
        }
        json += "]}";

        return buildResponse(200, json);
    }
}

// Handle /confirm endpoint
string handleConfirm(AVLNode* root, const string& url) {
    string q = getParam(url, "q");
    if (!q.empty()) {
        AVLNode* result = search(root, q);
        if (result != NULL) {
            result->frequency++;
            return buildResponse(200, "{\"success\": true}");
        }
    }
    return buildResponse(200, "{\"success\": false}");
}

// ===== NEW: Handle /history endpoint — returns recent searches from Circular Queue =====
string handleHistory() {
    string items[10];
    int count = 0;
    recentSearches.getAll(items, count);

    string json = "{";
    json += "\"recent\": [";
    for (int i = 0; i < count; i++) {
        json += "\"" + escapeJSON(items[i]) + "\"";
        if (i != count - 1) json += ",";
    }
    json += "],";
    json += "\"count\": " + to_string(count) + ",";
    json += "\"current\": \"" + escapeJSON(currentWord) + "\",";
    json += "\"canGoBack\": " + string(backStack.isEmpty() ? "false" : "true") + ",";
    json += "\"canGoForward\": " + string(forwardStack.isEmpty() ? "false" : "true");
    json += "}";

    return buildResponse(200, json);
}

// ===== NEW: Handle /back endpoint — pops from backStack, pushes current to forwardStack =====
string handleBack() {
    if (backStack.isEmpty()) {
        return buildResponse(200, "{\"success\": false, \"reason\": \"No history to go back to\"}");
    }

    // Push current to forward stack
    if (!currentWord.empty()) {
        forwardStack.push(currentWord);
    }

    // Pop from back stack
    currentWord = backStack.pop();

    string json = "{";
    json += "\"success\": true,";
    json += "\"word\": \"" + escapeJSON(currentWord) + "\",";
    json += "\"canGoBack\": " + string(backStack.isEmpty() ? "false" : "true") + ",";
    json += "\"canGoForward\": " + string(forwardStack.isEmpty() ? "false" : "true");
    json += "}";

    return buildResponse(200, json);
}

// ===== NEW: Handle /forward endpoint — pops from forwardStack, pushes current to backStack =====
string handleForward() {
    if (forwardStack.isEmpty()) {
        return buildResponse(200, "{\"success\": false, \"reason\": \"No history to go forward to\"}");
    }

    // Push current to back stack
    if (!currentWord.empty()) {
        backStack.push(currentWord);
    }

    // Pop from forward stack
    currentWord = forwardStack.pop();

    string json = "{";
    json += "\"success\": true,";
    json += "\"word\": \"" + escapeJSON(currentWord) + "\",";
    json += "\"canGoBack\": " + string(backStack.isEmpty() ? "false" : "true") + ",";
    json += "\"canGoForward\": " + string(forwardStack.isEmpty() ? "false" : "true");
    json += "}";

    return buildResponse(200, json);
}

// ===== HELPER: Collect all words with frequency > 0 from AVL tree (in-order traversal) =====
void collectFrequencies(AVLNode* root, HeapNode* nodes, int& count, int maxCount) {
    if (root == NULL || count >= maxCount) return;

    collectFrequencies(root->left, nodes, count, maxCount);

    if (root->frequency > 0 && count < maxCount) {
        nodes[count] = HeapNode(root->word, root->frequency);
        count++;
    }

    collectFrequencies(root->right, nodes, count, maxCount);
}

// ===== NEW: Handle /trending endpoint — uses Max-Heap to get top 5 most searched words =====
string handleTrending(AVLNode* root) {
    // Step 1: Collect all words with frequency > 0 from AVL tree — O(n)
    HeapNode nodes[500];
    int totalCount = 0;
    collectFrequencies(root, nodes, totalCount, 500);

    if (totalCount == 0) {
        return buildResponse(200, "{\"trending\": [], \"heapSize\": 0, \"totalSearched\": 0}");
    }

    // Step 2: Build a Max-Heap from collected nodes — O(n)
    MaxHeap heap(500);
    heap.buildHeap(nodes, totalCount);

    // Step 3: Extract top 5 — O(k log n) where k=5
    int k = 5;
    HeapNode topK[5];
    int extracted = heap.getTopK(topK, k);

    // Step 4: Build JSON response
    string json = "{";
    json += "\"trending\": [";
    for (int i = 0; i < extracted; i++) {
        json += "{";
        json += "\"word\": \"" + escapeJSON(topK[i].word) + "\",";
        json += "\"frequency\": " + to_string(topK[i].frequency) + ",";
        json += "\"rank\": " + to_string(i + 1);
        json += "}";
        if (i != extracted - 1) json += ",";
    }
    json += "],";
    json += "\"heapSize\": " + to_string(totalCount) + ",";
    json += "\"totalSearched\": " + to_string(totalCount);
    json += "}";

    return buildResponse(200, json);
}

// ===== NEW: Handle /addword endpoint — inserts a new word into AVL tree and saves to file =====
string handleAddWord(AVLNode*& root, const string& body) {
    string word = getJSONValue(body, "word");
    string meaning = getJSONValue(body, "meaning");
    string synonyms = getJSONValue(body, "synonyms");
    string antonyms = getJSONValue(body, "antonyms");
    string partOfSpeech = getJSONValue(body, "partOfSpeech");

    if (word.empty()) {
        return buildResponse(400, "{\"success\": false, \"error\": \"Word is required\"}");
    }

    if (meaning.empty()) {
        return buildResponse(400, "{\"success\": false, \"error\": \"Meaning is required\"}");
    }

    // Check if word already exists
    AVLNode* existing = search(root, word);
    if (existing != NULL) {
        return buildResponse(409, "{\"success\": false, \"error\": \"Word already exists\"}");
    }

    // Insert into AVL tree
    root = insert(root, word, meaning, synonyms, antonyms, partOfSpeech);

    // Update synonym graph with new word
    wordGraph.addVertex(word);

    // Save to dictionary file
    ofstream file("data/dictionary.txt");
    saveToFile(root, file);
    file.close();

    string json = "{";
    json += "\"success\": true,";
    json += "\"word\": \"" + escapeJSON(word) + "\",";
    json += "\"message\": \"Word added successfully\"";
    json += "}";
    return buildResponse(200, json);
}

int main() {
    // Initialize Winsock
    WSADATA wsaData;
    if (WSAStartup(MAKEWORD(2, 2), &wsaData) != 0) {
        cerr << "WSAStartup failed" << endl;
        return 1;
    }

    // Load dictionary into AVL tree
    AVLNode* root = NULL;
    root = loadFromFile(root);
    cout << "Dictionary loaded into AVL tree." << endl;

    // Build synonym graph from AVL tree
    wordGraph.buildFromAVL(root);
    cout << "Synonym graph built: " << wordGraph.getVertexCount() << " vertices, "
         << wordGraph.getEdgeCount() << " edges." << endl;

    // Create socket
    SOCKET serverSocket = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP);
    if (serverSocket == INVALID_SOCKET) {
        cerr << "Socket creation failed: " << WSAGetLastError() << endl;
        WSACleanup();
        return 1;
    }

    // Allow port reuse
    int opt = 1;
    setsockopt(serverSocket, SOL_SOCKET, SO_REUSEADDR, (const char*)&opt, sizeof(opt));

    // Bind
    struct sockaddr_in serverAddr;
    memset(&serverAddr, 0, sizeof(serverAddr));
    serverAddr.sin_family = AF_INET;
    serverAddr.sin_addr.s_addr = inet_addr("127.0.0.1");
    serverAddr.sin_port = htons(18080);

    if (bind(serverSocket, (struct sockaddr*)&serverAddr, sizeof(serverAddr)) == SOCKET_ERROR) {
        cerr << "Bind failed: " << WSAGetLastError() << endl;
        closesocket(serverSocket);
        WSACleanup();
        return 1;
    }

    // Listen
    if (listen(serverSocket, 10) == SOCKET_ERROR) {
        cerr << "Listen failed: " << WSAGetLastError() << endl;
        closesocket(serverSocket);
        WSACleanup();
        return 1;
    }

    cout << "SmartLex Backend running at http://localhost:18080" << endl;
    cout << "Endpoints: /search, /suggest, /confirm, /history, /back, /forward, /trending, /cache, /explore" << endl;
    cout << "Press Ctrl+C to stop." << endl;

    // Main server loop (single-threaded)
    while (true) {
        struct sockaddr_in clientAddr;
        int clientLen = sizeof(clientAddr);
        SOCKET clientSocket = accept(serverSocket, (struct sockaddr*)&clientAddr, &clientLen);

        if (clientSocket == INVALID_SOCKET) {
            cerr << "Accept failed: " << WSAGetLastError() << endl;
            continue;
        }

        // Read the HTTP request
        char buffer[4096];
        memset(buffer, 0, sizeof(buffer));
        int bytesRead = recv(clientSocket, buffer, sizeof(buffer) - 1, 0);

        if (bytesRead > 0) {
            string request(buffer);

            // Parse the first line to get the method and URL
            string firstLine = request.substr(0, request.find("\r\n"));
            string method, url, version;
            istringstream lineStream(firstLine);
            lineStream >> method >> url >> version;

            string response;

            if (method == "OPTIONS") {
                response = buildResponse(200, "");
            } else if (method == "GET") {
                string path = getPath(url);

                if (path == "/search") {
                    response = handleSearch(root, url);
                } else if (path == "/suggest") {
                    response = handleSuggest(root, url);
                } else if (path == "/confirm") {
                    response = handleConfirm(root, url);
                } else if (path == "/history") {
                    response = handleHistory();
                } else if (path == "/back") {
                    response = handleBack();
                } else if (path == "/forward") {
                    response = handleForward();
                } else if (path == "/trending") {
                    response = handleTrending(root);
                } else if (path == "/cache") {
                    // Return current cache state
                    string keys[5];
                    int freqs[5];
                    int cacheCount = wordCache.getAll(keys, freqs, 5);

                    string cjson = "{";
                    cjson += "\"entries\": [";
                    for (int ci = 0; ci < cacheCount; ci++) {
                        cjson += "{\"word\": \"" + escapeJSON(keys[ci]) + "\", \"frequency\": " + to_string(freqs[ci]) + "}";
                        if (ci != cacheCount - 1) cjson += ",";
                    }
                    cjson += "],";
                    cjson += "\"size\": " + to_string(wordCache.getSize()) + ",";
                    cjson += "\"capacity\": " + to_string(wordCache.getCapacity()) + ",";
                    cjson += "\"hits\": " + to_string(wordCache.getHits()) + ",";
                    cjson += "\"misses\": " + to_string(wordCache.getMisses()) + ",";
                    cjson += "\"mru\": \"" + escapeJSON(wordCache.getMRUWord()) + "\",";
                    cjson += "\"lru\": \"" + escapeJSON(wordCache.getLRUWord()) + "\"";
                    cjson += "}";
                    response = buildResponse(200, cjson);
                } else if (path == "/explore") {
                    // BFS exploration of synonym graph
                    string q = getParam(url, "q");
                    string depthStr = getParam(url, "depth");
                    int maxDepth = 2; // Default: 2 degrees of separation
                    if (!depthStr.empty()) maxDepth = atoi(depthStr.c_str());
                    if (maxDepth < 1) maxDepth = 1;
                    if (maxDepth > 3) maxDepth = 3;

                    if (q.empty()) {
                        response = buildResponse(200, "{\"error\":\"No query provided\"}");
                    } else {
                        // Run BFS
                        BFSNode results[50];
                        int count = wordGraph.bfs(q, results, 50, maxDepth);

                        // Get direct neighbors
                        string nWords[20];
                        string nTypes[20];
                        int nCount = wordGraph.getNeighbors(q, nWords, nTypes, 20);

                        string ejson = "{";
                        ejson += "\"source\": \"" + escapeJSON(q) + "\",";
                        ejson += "\"maxDepth\": " + to_string(maxDepth) + ",";
                        ejson += "\"directConnections\": " + to_string(nCount) + ",";
                        ejson += "\"totalFound\": " + to_string(count) + ",";
                        ejson += "\"graphStats\": {";
                        ejson += "\"vertices\": " + to_string(wordGraph.getVertexCount()) + ",";
                        ejson += "\"edges\": " + to_string(wordGraph.getEdgeCount());
                        ejson += "},";

                        // Group results by depth
                        ejson += "\"levels\": [";
                        for (int d = 1; d <= maxDepth; d++) {
                            ejson += "{\"depth\": " + to_string(d) + ", \"words\": [";
                            bool first = true;
                            for (int i = 0; i < count; i++) {
                                if (results[i].depth == d) {
                                    if (!first) ejson += ",";
                                    ejson += "{\"word\": \"" + escapeJSON(results[i].word) + "\",";
                                    ejson += "\"relation\": \"" + escapeJSON(results[i].relation) + "\"}";
                                    first = false;
                                }
                            }
                            ejson += "]}";
                            if (d < maxDepth) ejson += ",";
                        }
                        ejson += "]";

                        ejson += "}";
                        response = buildResponse(200, ejson);
                    }
                } else {
                    response = buildResponse(404, "{\"error\":\"Not found\"}");
                }
            } else if (method == "POST") {
                string path = getPath(url);
                string body = getPostBody(request);

                if (path == "/addword") {
                    response = handleAddWord(root, body);
                } else {
                    response = buildResponse(404, "{\"error\":\"Not found\"}");
                }
            } else {
                response = buildResponse(405, "{\"error\":\"Method not allowed\"}");
            }

            send(clientSocket, response.c_str(), response.length(), 0);
        }

        closesocket(clientSocket);
    }

    closesocket(serverSocket);
    WSACleanup();
    return 0;
}

#ifndef GRAPH_H
#define GRAPH_H

#include <string>
#include <map>
#include <vector>
#include <queue>
#include <set>
#include <sstream>
#include "avl.h"

using namespace std;

// ============================================================
//  SYNONYM GRAPH — Adjacency List + BFS
//  Build Graph: O(V + E), BFS Traversal: O(V + E)
//
//  Each dictionary word is a vertex.
//  An edge exists between two words if one is a synonym
//  or antonym of the other AND both exist in the dictionary.
//  BFS discovers related words at increasing degrees of separation.
// ============================================================

// A single edge in the graph
struct Edge {
    string target;      // Connected word
    string type;        // "synonym" or "antonym"

    Edge(string t, string tp) {
        target = t;
        type = tp;
    }
};

// BFS result: a word discovered at a certain depth
struct BFSNode {
    string word;
    int depth;          // Degree of separation from source
    string relation;    // How it's connected ("synonym" or "antonym")

    BFSNode() {
        word = "";
        depth = 0;
        relation = "";
    }

    BFSNode(string w, int d, string r) {
        word = w;
        depth = d;
        relation = r;
    }
};

class SynonymGraph {
private:
    // Adjacency List: word → list of edges
    map<string, vector<Edge> > adjList;
    int vertexCount;
    int edgeCount;

public:
    SynonymGraph() {
        vertexCount = 0;
        edgeCount = 0;
    }

    // Add a vertex (word) to the graph
    void addVertex(string word) {
        if (adjList.find(word) == adjList.end()) {
            adjList[word] = vector<Edge>();
            vertexCount++;
        }
    }

    // Add an undirected edge between two words
    void addEdge(string from, string to, string type) {
        // Only add if both vertices exist
        if (adjList.find(from) == adjList.end() || adjList.find(to) == adjList.end())
            return;

        // Check if edge already exists to avoid duplicates
        bool exists = false;
        for (size_t i = 0; i < adjList[from].size(); i++) {
            if (adjList[from][i].target == to) {
                exists = true;
                break;
            }
        }

        if (!exists) {
            adjList[from].push_back(Edge(to, type));
            adjList[to].push_back(Edge(from, type));
            edgeCount++;
        }
    }

    // Helper: split a comma-separated string into individual words
    static vector<string> splitCSV(const string& s) {
        vector<string> result;
        stringstream ss(s);
        string item;
        while (getline(ss, item, ',')) {
            // Trim whitespace
            while (!item.empty() && item[0] == ' ') item.erase(0, 1);
            while (!item.empty() && item[item.size()-1] == ' ') item.erase(item.size()-1);
            if (!item.empty()) {
                result.push_back(item);
            }
        }
        return result;
    }

    // Build the graph from AVL tree (in-order traversal)
    // First pass: add all words as vertices
    // Second pass: add edges for synonyms/antonyms that exist in the dictionary
    void buildFromAVL(AVLNode* root) {
        // Collect all words first
        vector<string> allWords;
        vector<string> allSynonyms;
        vector<string> allAntonyms;
        collectWords(root, allWords, allSynonyms, allAntonyms);

        // Pass 1: Add all words as vertices
        for (size_t i = 0; i < allWords.size(); i++) {
            addVertex(allWords[i]);
        }

        // Pass 2: Add edges
        for (size_t i = 0; i < allWords.size(); i++) {
            // Process synonyms
            vector<string> syns = splitCSV(allSynonyms[i]);
            for (size_t j = 0; j < syns.size(); j++) {
                if (adjList.find(syns[j]) != adjList.end()) {
                    addEdge(allWords[i], syns[j], "synonym");
                }
            }

            // Process antonyms
            vector<string> ants = splitCSV(allAntonyms[i]);
            for (size_t j = 0; j < ants.size(); j++) {
                if (adjList.find(ants[j]) != adjList.end()) {
                    addEdge(allWords[i], ants[j], "antonym");
                }
            }
        }
    }

    // Helper: collect all words from AVL tree via in-order traversal
    void collectWords(AVLNode* root, vector<string>& words,
                      vector<string>& synonyms, vector<string>& antonyms) {
        if (root == NULL) return;
        collectWords(root->left, words, synonyms, antonyms);
        words.push_back(root->word);
        synonyms.push_back(root->synonyms);
        antonyms.push_back(root->antonyms);
        collectWords(root->right, words, synonyms, antonyms);
    }

    // ============================================================
    //  BFS — Breadth-First Search from a source word
    //  Discovers all connected words level by level
    //  Time: O(V + E), Space: O(V)
    // ============================================================
    int bfs(string source, BFSNode* results, int maxResults, int maxDepth) {
        if (adjList.find(source) == adjList.end()) return 0;

        int count = 0;
        set<string> visited;
        queue<BFSNode> q;        // Queue for BFS traversal

        // Start BFS from source
        visited.insert(source);
        q.push(BFSNode(source, 0, "source"));

        while (!q.empty() && count < maxResults) {
            BFSNode current = q.front();
            q.pop();

            // Add to results (skip the source word itself)
            if (current.depth > 0) {
                results[count] = current;
                count++;
            }

            // Don't explore beyond maxDepth
            if (current.depth >= maxDepth) continue;

            // Explore all neighbors
            vector<Edge>& neighbors = adjList[current.word];
            for (size_t i = 0; i < neighbors.size(); i++) {
                if (visited.find(neighbors[i].target) == visited.end()) {
                    visited.insert(neighbors[i].target);
                    q.push(BFSNode(neighbors[i].target, current.depth + 1, neighbors[i].type));
                }
            }
        }

        return count;
    }

    // Get the neighbor count for a specific word
    int getNeighborCount(string word) {
        if (adjList.find(word) == adjList.end()) return 0;
        return adjList[word].size();
    }

    // Get direct neighbors of a word
    int getNeighbors(string word, string* neighborWords, string* neighborTypes, int maxCount) {
        if (adjList.find(word) == adjList.end()) return 0;
        int count = 0;
        vector<Edge>& edges = adjList[word];
        for (size_t i = 0; i < edges.size() && count < maxCount; i++) {
            neighborWords[count] = edges[i].target;
            neighborTypes[count] = edges[i].type;
            count++;
        }
        return count;
    }

    int getVertexCount() { return vertexCount; }
    int getEdgeCount() { return edgeCount; }
};

#endif

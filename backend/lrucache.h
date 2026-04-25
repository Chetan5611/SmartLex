#ifndef LRUCACHE_H
#define LRUCACHE_H

#include <string>
#include <map>
using namespace std;

// ============================================================
//  LRU CACHE — Doubly Linked List + Hash Map
//  Get: O(1), Put: O(1), Eviction: O(1)
//
//  The Doubly Linked List maintains access order (most recent at head).
//  The Hash Map provides O(1) key-to-node lookup.
//  Together they achieve O(1) for all cache operations.
// ============================================================

// Cached word data
struct WordCacheData {
    string word;
    string meaning;
    string synonyms;
    string antonyms;
    string partOfSpeech;
    int frequency;

    WordCacheData() {
        word = "";
        meaning = "";
        synonyms = "";
        antonyms = "";
        partOfSpeech = "";
        frequency = 0;
    }

    WordCacheData(string w, string m, string s, string a, string p, int f) {
        word = w;
        meaning = m;
        synonyms = s;
        antonyms = a;
        partOfSpeech = p;
        frequency = f;
    }
};

// Doubly Linked List Node
struct DLLNode {
    string key;         // The word (used as cache key)
    WordCacheData value;    // The full word data
    DLLNode* prev;
    DLLNode* next;

    DLLNode(string k, WordCacheData v) {
        key = k;
        value = v;
        prev = NULL;
        next = NULL;
    }
};

class LRUCache {
private:
    int capacity;       // Maximum cache size
    int currentSize;    // Current number of entries

    DLLNode* head;      // Most recently used (dummy sentinel)
    DLLNode* tail;      // Least recently used (dummy sentinel)

    // Hash Map: word → pointer to DLL node — O(1) lookup
    map<string, DLLNode*> cacheMap;

    // Stats
    int totalHits;
    int totalMisses;

    // ---- Internal DLL Operations (all O(1)) ----

    // Add node right after head (most recently used position)
    void addToFront(DLLNode* node) {
        node->next = head->next;
        node->prev = head;
        head->next->prev = node;
        head->next = node;
    }

    // Remove a node from its current position in the DLL
    void removeNode(DLLNode* node) {
        node->prev->next = node->next;
        node->next->prev = node->prev;
    }++

    // Move an existing node to the front (mark as most recently used)
    void moveToFront(DLLNode* node) {
        removeNode(node);
        addToFront(node);
    }

    // Remove the node just before tail (least recently used)
    DLLNode* removeLRU() {
        DLLNode* lru = tail->prev;
        removeNode(lru);
        return lru;
    }

public:
    LRUCache(int cap = 5) {
        capacity = cap;
        currentSize = 0;
        totalHits = 0;
        totalMisses = 0;

        // Create dummy sentinel nodes
        // head <-> ... <-> tail
        head = new DLLNode("", WordCacheData());
        tail = new DLLNode("", WordCacheData());
        head->next = tail;
        tail->prev = head;
    }

    // GET: Retrieve from cache — O(1)
    // Returns true if found (cache hit), false if not (cache miss)
    bool get(string key, WordCacheData& result) {
        if (cacheMap.find(key) == cacheMap.end()) {
            totalMisses++;
            return false;   // CACHE MISS
        }

        // CACHE HIT — move to front and return data
        DLLNode* node = cacheMap[key];
        moveToFront(node);
        result = node->value;
        totalHits++;
        return true;
    }

    // PUT: Add to cache — O(1)
    // If cache is full, evicts the least recently used entry
    void put(string key, WordCacheData value) {
        // If key already exists, update and move to front
        if (cacheMap.find(key) != cacheMap.end()) {
            DLLNode* existing = cacheMap[key];
            existing->value = value;
            moveToFront(existing);
            return;
        }

        // If cache is full, evict LRU
        if (currentSize >= capacity) {
            DLLNode* lru = removeLRU();
            cacheMap.erase(lru->key);
            delete lru;
            currentSize--;
        }

        // Insert new node at front
        DLLNode* newNode = new DLLNode(key, value);
        addToFront(newNode);
        cacheMap[key] = newNode;
        currentSize++;
    }

    // Update frequency of a cached item (if it exists)
    void updateFrequency(string key, int newFreq) {
        if (cacheMap.find(key) != cacheMap.end()) {
            cacheMap[key]->value.frequency = newFreq;
        }
    }

    // Get all cached entries (from MRU to LRU order) for display
    // Returns count of entries
    int getAll(string* keys, int* frequencies, int maxCount) {
        int count = 0;
        DLLNode* current = head->next;
        while (current != tail && count < maxCount) {
            keys[count] = current->key;
            frequencies[count] = current->value.frequency;
            count++;
            current = current->next;
        }
        return count;
    }

    int getHits() { return totalHits; }
    int getMisses() { return totalMisses; }
    int getSize() { return currentSize; }
    int getCapacity() { return capacity; }

    // Get the LRU (least recently used) word — the eviction candidate
    string getLRUWord() {
        if (tail->prev == head) return "";
        return tail->prev->key;
    }

    // Get the MRU (most recently used) word
    string getMRUWord() {
        if (head->next == tail) return "";
        return head->next->key;
    }

    ~LRUCache() {
        DLLNode* current = head;
        while (current != NULL) {
            DLLNode* next = current->next;
            delete current;
            current = next;
        }
    }
};

#endif

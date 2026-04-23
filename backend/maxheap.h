#ifndef MAXHEAP_H
#define MAXHEAP_H

#include <string>
using namespace std;

// ============================================================
//  MAX-HEAP (Array-based) — Used for Trending Words
//  Build Heap: O(n), Extract Max: O(log n), Get Top-K: O(n + k log n)
// ============================================================

struct HeapNode {
    string word;
    int frequency;

    HeapNode() {
        word = "";
        frequency = 0;
    }

    HeapNode(string w, int f) {
        word = w;
        frequency = f;
    }
};

class MaxHeap {
private:
    HeapNode* arr;
    int capacity;
    int heapSize;

    // Get parent index
    int parent(int i) { return (i - 1) / 2; }

    // Get left child index
    int leftChild(int i) { return 2 * i + 1; }

    // Get right child index
    int rightChild(int i) { return 2 * i + 2; }

    // Swap two nodes
    void swap(int i, int j) {
        HeapNode temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;
    }

    // Heapify DOWN — maintains max-heap property after extraction
    // Time: O(log n)
    void heapifyDown(int i) {
        int largest = i;
        int left = leftChild(i);
        int right = rightChild(i);

        if (left < heapSize && arr[left].frequency > arr[largest].frequency)
            largest = left;

        if (right < heapSize && arr[right].frequency > arr[largest].frequency)
            largest = right;

        if (largest != i) {
            swap(i, largest);
            heapifyDown(largest);
        }
    }

    // Heapify UP — maintains max-heap property after insertion
    // Time: O(log n)
    void heapifyUp(int i) {
        while (i > 0 && arr[parent(i)].frequency < arr[i].frequency) {
            swap(i, parent(i));
            i = parent(i);
        }
    }

public:
    MaxHeap(int maxCapacity = 500) {
        capacity = maxCapacity;
        arr = new HeapNode[capacity];
        heapSize = 0;
    }

    // Insert a node into the heap
    // Time: O(log n)
    void insert(string word, int frequency) {
        if (heapSize >= capacity) return;

        arr[heapSize] = HeapNode(word, frequency);
        heapSize++;
        heapifyUp(heapSize - 1);
    }

    // Extract the maximum (most frequent word)
    // Time: O(log n)
    HeapNode extractMax() {
        if (heapSize <= 0) return HeapNode("", -1);

        HeapNode maxNode = arr[0];
        arr[0] = arr[heapSize - 1];
        heapSize--;
        heapifyDown(0);

        return maxNode;
    }

    // Peek at the maximum without removing
    // Time: O(1)
    HeapNode peekMax() {
        if (heapSize <= 0) return HeapNode("", -1);
        return arr[0];
    }

    // Get current heap size
    int size() { return heapSize; }

    // Check if heap is empty
    bool isEmpty() { return heapSize == 0; }

    // Build heap from an existing array of nodes (bottom-up)
    // Time: O(n) — more efficient than n insertions which would be O(n log n)
    void buildHeap(HeapNode* nodes, int n) {
        if (n > capacity) n = capacity;

        for (int i = 0; i < n; i++) {
            arr[i] = nodes[i];
        }
        heapSize = n;

        // Start from last non-leaf node and heapify down
        for (int i = (heapSize / 2) - 1; i >= 0; i--) {
            heapifyDown(i);
        }
    }

    // Get top K elements (extracts K times)
    // Time: O(k log n)
    // Returns the count of elements actually extracted
    int getTopK(HeapNode* output, int k) {
        int count = 0;
        for (int i = 0; i < k && heapSize > 0; i++) {
            output[i] = extractMax();
            count++;
        }
        return count;
    }

    ~MaxHeap() {
        delete[] arr;
    }
};

#endif

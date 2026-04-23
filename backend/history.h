#ifndef HISTORY_H
#define HISTORY_H

#include <string>
using namespace std;

// ============================================================
//  STACK (Linked List) — Used for Back/Forward Navigation
//  Push: O(1), Pop: O(1), Peek: O(1)
// ============================================================

struct StackNode {
    string data;
    StackNode* next;

    StackNode(string val) {
        data = val;
        next = NULL;
    }
};

class Stack {
private:
    StackNode* topNode;
    int count;

public:
    Stack() {
        topNode = NULL;
        count = 0;
    }

    void push(string val) {
        StackNode* newNode = new StackNode(val);
        newNode->next = topNode;
        topNode = newNode;
        count++;
    }

    string pop() {
        if (topNode == NULL) return "";
        string val = topNode->data;
        StackNode* temp = topNode;
        topNode = topNode->next;
        delete temp;
        count--;
        return val;
    }

    string peek() {
        if (topNode == NULL) return "";
        return topNode->data;
    }

    bool isEmpty() {
        return topNode == NULL;
    }

    int size() {
        return count;
    }

    void clear() {
        while (topNode != NULL) {
            StackNode* temp = topNode;
            topNode = topNode->next;
            delete temp;
        }
        count = 0;
    }

    ~Stack() {
        clear();
    }
};

// ============================================================
//  CIRCULAR QUEUE (Array-based) — Used for Recent Search History
//  Enqueue: O(1), Dequeue: O(1), Fixed size (no overflow)
//  Avoids duplicates: if word exists, removes it and re-adds to rear
// ============================================================

class CircularQueue {
private:
    string* arr;
    int front;
    int rear;
    int capacity;
    int count;

public:
    CircularQueue(int maxSize = 10) {
        capacity = maxSize;
        arr = new string[capacity];
        front = 0;
        rear = -1;
        count = 0;
    }

    // Remove a specific element (for dedup) — O(n) but n is small (10)
    void removeItem(string val) {
        int writeIdx = front;
        int newCount = 0;

        string* temp = new string[capacity];

        for (int i = 0; i < count; i++) {
            int idx = (front + i) % capacity;
            if (arr[idx] != val) {
                temp[newCount] = arr[idx];
                newCount++;
            }
        }

        // Copy back
        for (int i = 0; i < newCount; i++) {
            arr[i] = temp[i];
        }
        delete[] temp;

        front = 0;
        rear = newCount - 1;
        count = newCount;
    }

    void enqueue(string val) {
        // Remove duplicate if exists
        removeItem(val);

        // If full after dedup, dequeue oldest
        if (count == capacity) {
            front = (front + 1) % capacity;
            count--;
        }

        rear = (rear + 1) % capacity;
        arr[rear] = val;
        count++;
    }

    string dequeue() {
        if (count == 0) return "";
        string val = arr[front];
        front = (front + 1) % capacity;
        count--;
        return val;
    }

    bool isEmpty() {
        return count == 0;
    }

    bool isFull() {
        return count == capacity;
    }

    int size() {
        return count;
    }

    // Get all items from newest to oldest (for display)
    // Returns items in reverse insertion order
    void getAll(string* output, int& outCount) {
        outCount = count;
        for (int i = 0; i < count; i++) {
            // Newest first: start from rear and go backwards
            int idx = (rear - i + capacity) % capacity;
            output[i] = arr[idx];
        }
    }

    ~CircularQueue() {
        delete[] arr;
    }
};

#endif

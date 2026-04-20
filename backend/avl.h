#ifndef AVL_H
#define AVL_H
#include <vector>
#include <string>
using namespace std;

struct AVLNode
{
    string word;
    string meaning;
    string synonyms;
    string antonyms;
    string partOfSpeech;

    int frequency;
    int height;

    AVLNode* left;
    AVLNode* right;

    AVLNode(string w, string m, string s, string a, string p)
    {
        word = w;
        meaning = m;
        synonyms = s;
        antonyms = a;
        partOfSpeech = p;

        frequency = 0;
        height = 1;

        left = NULL;
        right = NULL;
    }
};

AVLNode* insert(AVLNode*, string, string, string, string, string);
AVLNode* search(AVLNode*, string);
AVLNode* searchWithPath(AVLNode* root, std::string word, std::vector<std::string>& path);
AVLNode* loadFromFile(AVLNode*);

int height(AVLNode*);
int max(int, int);
int getBalance(AVLNode*);

AVLNode* leftRotate(AVLNode*);
AVLNode* rightRotate(AVLNode*);
//feature 1: prefix search
void prefixSearch(AVLNode*, string, vector<string>&);

//feature 2: prefix search with frequency sorting
void prefixSearch(AVLNode*, string, vector<string>&, int);

//feature 3: edit distance based spell correction
#include <vector>
#include <set>

int editDistance(string, string);
void spellCorrect(AVLNode*, string, vector<string>&);
void keyboardCorrect(AVLNode*, string, set<string>&);

//feature 4: frequency-based ranking
void rankByFrequency(AVLNode*, vector<string>&);
#endif


#include <fstream>
void saveToFile(AVLNode*, ofstream&);
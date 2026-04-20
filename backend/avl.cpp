#include "avl.h"
#include <map>
#include <set>

// Keyboard adjacency map for typo correction
map<char, string> keyboard = {
    {'q',"was"}, {'w',"qase"}, {'e',"wsdr"}, {'r',"edft"},
    {'t',"rfgy"}, {'y',"tghu"}, {'u',"yhji"}, {'i',"ujko"},
    {'o',"iklp"}, {'p',"ol"},
    {'a',"qwsz"}, {'s',"awedx"}, {'d',"serfc"}, {'f',"drtgcv"},
    {'g',"ftyhbv"}, {'h',"gyujnb"}, {'j',"huikmn"},
    {'k',"jiolm"}, {'l',"kop"},
    {'z',"asx"}, {'x',"zsdc"}, {'c',"xdfv"},
    {'v',"cfgb"}, {'b',"vghn"}, {'n',"bhjm"}, {'m',"njk"}
};

int height(AVLNode* node)
{
    if(node == NULL)
        return 0;
    return node->height;
}

int max(int a, int b)
{
    return (a > b) ? a : b;
}

int getBalance(AVLNode* node)
{
    if(node == NULL)
        return 0;
    return height(node->left) - height(node->right);
}

AVLNode* rightRotate(AVLNode* y)
{
    AVLNode* x = y->left;
    AVLNode* T2 = x->right;

    x->right = y;
    y->left = T2;

    y->height = max(height(y->left), height(y->right)) + 1;
    x->height = max(height(x->left), height(x->right)) + 1;

    return x;
}

AVLNode* leftRotate(AVLNode* x)
{
    AVLNode* y = x->right;
    AVLNode* T2 = y->left;

    y->left = x;
    x->right = T2;

    x->height = max(height(x->left), height(x->right)) + 1;
    y->height = max(height(y->left), height(y->right)) + 1;

    return y;
}


AVLNode* insert(AVLNode* node, string word, string meaning, string synonyms, string antonyms, string partOfSpeech)
{
    if(node == NULL)
        return new AVLNode(word, meaning, synonyms, antonyms, partOfSpeech);

    if(word < node->word)
        node->left = insert(node->left, word, meaning, synonyms, antonyms, partOfSpeech);
    else if(word > node->word)
        node->right = insert(node->right, word, meaning, synonyms, antonyms, partOfSpeech);
    else
        return node;

    node->height = 1 + max(height(node->left), height(node->right));

    int balance = getBalance(node);

    if(balance > 1 && word < node->left->word)
        return rightRotate(node);

    if(balance < -1 && word > node->right->word)
        return leftRotate(node);

    if(balance > 1 && word > node->left->word)
    {
        node->left = leftRotate(node->left);
        return rightRotate(node);
    }

    if(balance < -1 && word < node->right->word)
    {
        node->right = rightRotate(node->right);
        return leftRotate(node);
    }

    return node;
}

AVLNode* search(AVLNode* root, string word)
{
    if(root == NULL)
        return NULL;

    if(word == root->word)
        return root;

    if(word < root->word)
        return search(root->left, word);

    return search(root->right, word);
}
AVLNode* searchWithPath(AVLNode* root, string word, vector<string>& path)
{
    if(root == NULL)
        return NULL;

    // Log the current node we are looking at!
    path.push_back(root->word);

    if(word == root->word)
        return root;

    if(word < root->word)
        return searchWithPath(root->left, word, path);

    return searchWithPath(root->right, word, path);
}

#include <fstream>
#include <sstream>

AVLNode* loadFromFile(AVLNode* root)
{
    ifstream file("D:/PROJECTS/4th sem Projects/DATA STRUCTURE/smartLex/backend/data/dictionary.txt");
    string line;

    while(getline(file, line))
    {
        string word, meaning, synonyms, antonyms, partOfSpeech;

        stringstream ss(line);

        getline(ss, word, '|');
        getline(ss, meaning, '|');
        getline(ss, synonyms, '|');
        getline(ss, antonyms, '|');
        string freqStr;
        getline(ss, partOfSpeech, '|');
        getline(ss, freqStr, '|');

        root = insert(root, word, meaning, synonyms, antonyms, partOfSpeech);

        AVLNode* node = search(root, word);
        if(node != NULL)
            node->frequency = stoi(freqStr);
    }

    file.close();
    return root;
}

#include <vector>

void prefixSearch(AVLNode* root, string prefix, vector<string>& result)
{
    if(root == NULL)
        return;

    if(root->word.compare(0, prefix.length(), prefix) == 0)
        result.push_back(root->word);

    if(prefix < root->word)
        prefixSearch(root->left, prefix, result);

    if(prefix > root->word || root->word.compare(0, prefix.length(), prefix) == 0)
        prefixSearch(root->right, prefix, result);
}

void prefixSearch(AVLNode* root, string prefix, vector<string>& result, int limit)
{
    if(root == NULL || result.size() >= limit)
        return;

    if(root->word.compare(0, prefix.length(), prefix) == 0)
        result.push_back(root->word);

    if(prefix < root->word)
        prefixSearch(root->left, prefix, result, limit);

    if(prefix > root->word || root->word.compare(0, prefix.length(), prefix) == 0)
        prefixSearch(root->right, prefix, result, limit);
}

int editDistance(string a, string b)
{
    int m = a.length();
    int n = b.length();

    int dp[50][50];

    for(int i = 0; i <= m; i++)
        dp[i][0] = i;

    for(int j = 0; j <= n; j++)
        dp[0][j] = j;

    for(int i = 1; i <= m; i++)
    {
        for(int j = 1; j <= n; j++)
        {
            if(a[i-1] == b[j-1])
                dp[i][j] = dp[i-1][j-1];
            else
            {
                int x = dp[i-1][j];
                int y = dp[i][j-1];
                int z = dp[i-1][j-1];
                dp[i][j] = 1 + min(x, min(y, z));
            }
        }
    }
    return dp[m][n];
}

void spellCorrect(AVLNode* root, string word, vector<string>& result)
{
    if(root == NULL)
        return;

    int dist = editDistance(root->word, word);

    if(dist <= 2)
        result.push_back(root->word);

    spellCorrect(root->left, word, result);
    spellCorrect(root->right, word, result);
}

void keyboardCorrect(AVLNode* root, string word, set<string>& results)
{
    for(int i = 0; i < word.length(); i++)
    {
        char original = word[i];

        if(keyboard.find(original) == keyboard.end())
            continue;

        for(char adj : keyboard[original])
        {
            word[i] = adj;

            AVLNode* found = search(root, word);
            if(found != NULL)
                results.insert(word);
        }

        word[i] = original;
    }
}

#include <algorithm>

void rankByFrequency(AVLNode* root, vector<string>& words)
{
    sort(words.begin(), words.end(), [&](string a, string b) {
        AVLNode* x = search(root, a);
        AVLNode* y = search(root, b);

        if(x == NULL || y == NULL)
            return false;

        return x->frequency > y->frequency;
    });
}

void saveToFile(AVLNode* root, ofstream& file)
{
    if(root == NULL)
        return;

    saveToFile(root->left, file);

    file << root->word << "|"
         << root->meaning << "|"
         << root->synonyms << "|"
         << root->antonyms << "|"
         << root->partOfSpeech << "|"
         << root->frequency << "\n";

    saveToFile(root->right, file);
}
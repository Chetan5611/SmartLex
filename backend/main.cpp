#include <iostream>
#include <vector>
#include <set>
#include <unordered_set>
#include <fstream>
#include "avl.h"

using namespace std;

// remove trailing spaces
void trim(string &s)
{
    while(!s.empty() && s.back() == ' ')
        s.pop_back();
}

void displayWord(AVLNode* node)
{
    node->frequency++;

    cout << "\nWord: " << node->word;
    cout << "\nMeaning: " << node->meaning;
    cout << "\nSynonyms: " << node->synonyms;
    cout << "\nAntonyms: " << node->antonyms;
    cout << "\nPart of Speech: " << node->partOfSpeech;
    cout << "\nSearch Count: " << node->frequency << "\n";
}

int main()
{
    AVLNode* root = NULL;

    // ✅ FIXED PATH
    root = loadFromFile(root);

    int choice;
    string input;

    while(true)
    {
        cout << "\n========== SmartLex Dictionary ==========\n";
        cout << "1. Search Word\n";
        cout << "2. Prefix Search (Top 5)\n";
        cout << "3. Add New Word\n";
        cout << "4. Exit\n";
        cout << "Enter choice: ";
        cin >> choice;

        if(choice == 1)
        {
            cout << "Enter word: ";
            cin >> input;

            trim(input);   // ✅ FIX

            AVLNode* result = search(root, input);

            if(result != NULL)
            {
                displayWord(result);
            }
            else
            {
                cout << "Word not found.\n";

                unordered_set<string> unique;
                vector<string> suggestions;

                set<string> keyboardResults;
                keyboardCorrect(root, input, keyboardResults);

                for(string w : keyboardResults)
                {
                    unique.insert(w);
                    suggestions.push_back(w);
                }

                vector<string> fallback;
                spellCorrect(root, input, fallback);

                for(string w : fallback)
                {
                    if(unique.find(w) == unique.end())
                        suggestions.push_back(w);
                }

                if(!suggestions.empty())
                {
                    rankByFrequency(root, suggestions);

                    cout << "Did you mean:\n";
                    for(int i = 0; i < suggestions.size(); i++)
                        cout << i + 1 << ". " << suggestions[i] << endl;

                    cout << "Select option (0 to cancel): ";
                    int opt;
                    cin >> opt;

                    if(opt > 0 && opt <= suggestions.size())
                    {
                        AVLNode* selected = search(root, suggestions[opt - 1]);
                        if(selected != NULL)
                            displayWord(selected);
                    }
                }
                else
                {
                    cout << "No close matches found.\n";
                }
            }
        }

        else if(choice == 2)
        {
            cout << "Enter prefix: ";
            cin >> input;

            trim(input);   // ✅ FIX

            vector<string> suggestions;
            prefixSearch(root, input, suggestions, 5);

            if(suggestions.empty())
                cout << "No suggestions found\n";
            else
            {
                rankByFrequency(root, suggestions);

                cout << "Suggestions:\n";
                for(int i = 0; i < suggestions.size(); i++)
                    cout << i + 1 << ". " << suggestions[i] << endl;

                cout << "Select option (0 to cancel): ";
                int opt;
                cin >> opt;

                if(opt > 0 && opt <= suggestions.size())
                {
                    AVLNode* selected = search(root, suggestions[opt - 1]);
                    if(selected != NULL)
                        displayWord(selected);
                }
            }
        }

        else if(choice == 3)
        {
            string word, meaning, synonyms, antonyms, pos;

            cout << "Enter new word: ";
            cin >> word;

            trim(word);   // ✅ FIX

            if(search(root, word) != NULL)
            {
                cout << "Word already exists!\n";
                continue;
            }

            cin.ignore();

            cout << "Enter meaning: ";
            getline(cin, meaning);

            cout << "Enter synonyms: ";
            getline(cin, synonyms);

            cout << "Enter antonyms: ";
            getline(cin, antonyms);

            cout << "Enter part of speech: ";
            getline(cin, pos);

            root = insert(root, word, meaning, synonyms, antonyms, pos);

            // save immediately to dictionary.txt
            ofstream file("D:/PROJECTS/4th sem Projects/DATA STRUCTURE/smartLex/backend/data/dictionary.txt");
            saveToFile(root, file);
            file.close();

            cout << "Word added successfully and saved.\n";
        }   

        else if(choice == 4)
    {
    cout << "Saving to file...\n";

    ofstream file("D:/PROJECTS/4th sem Projects/DATA STRUCTURE/smartLex/backend/data/dictionary.txt");   // <-- TEMP SIMPLE NAME
    saveToFile(root, file);
    file.close();

    cout << "Saved.\n";
    break;
}

        else
        {
            cout << "Invalid choice\n";
        }
    }

    return 0;
}
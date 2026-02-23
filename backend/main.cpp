#include <iostream>
#include <vector>
#include <set>
#include <unordered_set>
#include "avl.h"

using namespace std;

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
    root = loadFromFile(root);

    int choice;
    string input;

    while(true)
    {
        cout << "\n========== SmartLex Dictionary ==========\n";
        cout << "1. Search Word\n";
        cout << "2. Prefix Search (Top 5)\n";
        cout << "3. Exit\n";
        cout << "Enter choice: ";
        cin >> choice;

        if(choice == 1)
        {
            cout << "Enter word: ";
            cin >> input;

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

                // Keyboard correction
                set<string> keyboardResults;
                keyboardCorrect(root, input, keyboardResults);

                for(string w : keyboardResults)
                {
                    unique.insert(w);
                    suggestions.push_back(w);
                }

                // Edit distance fallback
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
            break;
        }

        else
        {
            cout << "Invalid choice\n";
        }
    }

    return 0;
}
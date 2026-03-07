#define _WIN32_WINNT 0x0A00
#define WIN32_LEAN_AND_MEAN
#include "http/httplib.h"

#include <iostream>
#include <vector>
#include <set>
#include <unordered_set>
#include <string>
#include "avl.h"

using namespace httplib;
using namespace std;

// Helper to escape JSON strings safely
string escapeJSON(const string& s) {
    string result;
    for (char c : s) {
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

int main()
{
    AVLNode* root = NULL;
    root = loadFromFile(root);

    Server svr;

    // 1. PREFIX SEARCH (Auto-Suggestions) - We need to make sure this is here!
    svr.Get("/suggest", [&](const Request& req, Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        if (!req.has_param("q")) {
            res.set_content("[]", "application/json");
            return;
        }

        string prefix = req.get_param_value("q");
        vector<string> results;
        prefixSearch(root, prefix, results, 5);

        string json = "[";
        for (int i = 0; i < results.size(); i++) {
            json += "\"" + escapeJSON(results[i]) + "\"";
            if (i != results.size() - 1)
                json += ",";
        }
        json += "]";

        res.set_content(json, "application/json");
    });

    // 2. EXACT SEARCH & SMART CORRECTION (With the new Path Tracking!)
    svr.Get("/search", [&](const Request& req, Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        if (!req.has_param("q")) {
            res.set_content("{\"error\":\"No query provided\"}", "application/json");
            return;
        }

        string q = req.get_param_value("q");
        
        // Track the path!
        vector<string> path;
        AVLNode* result = searchWithPath(root, q, path);

        // Format the path into a JSON array
        string pathJson = "[";
        for(size_t i = 0; i < path.size(); i++) {
            pathJson += "\"" + escapeJSON(path[i]) + "\"";
            if(i != path.size() - 1) pathJson += ",";
        }
        pathJson += "]";

        if (result != NULL) {
            // Word Found!
            string json = "{";
            json += "\"found\": true,";
            json += "\"word\": \"" + escapeJSON(result->word) + "\",";
            json += "\"meaning\": \"" + escapeJSON(result->meaning) + "\",";
            json += "\"synonyms\": \"" + escapeJSON(result->synonyms) + "\",";
            json += "\"antonyms\": \"" + escapeJSON(result->antonyms) + "\",";
            json += "\"partOfSpeech\": \"" + escapeJSON(result->partOfSpeech) + "\",";
            json += "\"frequency\": " + to_string(result->frequency) + ",";
            json += "\"traversal_path\": " + pathJson; // Inject path
            json += "}";
            res.set_content(json, "application/json");
        } else {
            // Word NOT found! Run Typo Correction.
            unordered_set<string> unique;
            vector<string> suggestions;

            set<string> keyboardResults;
            keyboardCorrect(root, q, keyboardResults);
            for(string w : keyboardResults) { unique.insert(w); suggestions.push_back(w); }

            vector<string> fallback;
            spellCorrect(root, q, fallback);
            for(string w : fallback) {
                if(unique.find(w) == unique.end()) suggestions.push_back(w);
            }

            // Build JSON response
            string json = "{";
            json += "\"found\": false,";
            json += "\"traversal_path\": " + pathJson + ","; // Inject path even on fail
            json += "\"suggestions\": [";
            
            if (!suggestions.empty()) {
                rankByFrequency(root, suggestions);
                for (int i = 0; i < suggestions.size(); i++) {
                    json += "\"" + escapeJSON(suggestions[i]) + "\"";
                    if (i != suggestions.size() - 1) json += ",";
                }
            }
            json += "]}";
            
            res.set_content(json, "application/json");
        }
    });

    // 3. FREQUENCY UPDATE
    svr.Get("/confirm", [&](const Request& req, Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        if (req.has_param("q")) {
            string q = req.get_param_value("q");
            AVLNode* result = search(root, q); // Normal search is fine here
            if (result != NULL) {
                result->frequency++;
                res.set_content("{\"success\": true}", "application/json");
                return;
            }
        }
        res.set_content("{\"success\": false}", "application/json");
    });

    cout << "SmartLex Backend running at http://localhost:18080\n";
    svr.listen("localhost", 18080);
}
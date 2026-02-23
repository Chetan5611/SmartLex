#include <iostream>
#include "avl.h"
#include "http/httplib.h"

using namespace httplib;
using namespace std;

int main()
{
    AVLNode* root = NULL;
    root = loadFromFile(root);

    Server svr;

    svr.Get("/suggest", [&](const Request& req, Response& res) {
        if (!req.has_param("q")) {
            res.set_content("[]", "application/json");
            return;
        }

        string prefix = req.get_param_value("q");
        vector<string> results;
        prefixSearch(root, prefix, results);

        string json = "[";
        for (int i = 0; i < results.size(); i++) {
            json += "\"" + results[i] + "\"";
            if (i != results.size() - 1)
                json += ",";
        }
        json += "]";

        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_content(json, "application/json");
    });

    cout << "Server running at http://localhost:18080\n";
    svr.listen("localhost", 18080);
}
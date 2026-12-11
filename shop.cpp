// Frame House - Shop Manager (C++)
// For the shop owner: manage stock, record sales, see totals.
// Build:  g++ -std=c++17 shop.cpp -o shop      Run: ./shop
#include <iostream>
#include <fstream>
#include <sstream>
#include <vector>
#include <string>
#include <iomanip>
#include <limits>
using namespace std;

struct Product { int id; string name; double price; int stock; };

vector<Product> products;
const string FILE_NAME = "products.txt";   // saved as: id|name|price|stock
const string SALES_FILE = "sales.txt";     // saved as: item|qty|total

void loadProducts() {
    ifstream in(FILE_NAME);
    string line;
    while (getline(in, line)) {
        stringstream ss(line);
        string id, name, price, stock;
        getline(ss, id, '|'); getline(ss, name, '|');
        getline(ss, price, '|'); getline(ss, stock, '|');
        if (!id.empty()) products.push_back({stoi(id), name, stod(price), stoi(stock)});
    }
    if (products.empty()) {  // first run: starter items
        products = {{1,"Classic Wood Frame",80,10},{2,"Black Modern Frame",95,10},
                    {3,"Gold Wide Frame",120,5},{4,"Wall Art Print",60,15},
                    {5,"Photo Album",70,8}};
    }
}
void saveProducts() {
    ofstream out(FILE_NAME);
    for (auto &p : products) out << p.id << '|' << p.name << '|' << p.price << '|' << p.stock << '\n';
}
int readInt(const string &ask) {
    int n;
    while (cout << ask, !(cin >> n)) {
        cin.clear(); cin.ignore(numeric_limits<streamsize>::max(), '\n');
        cout << "Please type a number.\n";
    }
    return n;
}
Product* findProduct(int id) {
    for (auto &p : products) if (p.id == id) return &p;
    return nullptr;
}
void showProducts() {
    cout << "\n" << left << setw(5) << "ID" << setw(24) << "Name" << setw(10) << "Price" << "Stock\n";
    cout << string(46, '-') << "\n";
    for (auto &p : products)
        cout << left << setw(5) << p.id << setw(24) << p.name
             << setw(10) << fixed << setprecision(2) << p.price
             << p.stock << (p.stock < 3 ? "  (low!)" : "") << "\n";
}
void addProduct() {
    Product p; p.id = products.empty() ? 1 : products.back().id + 1;
    cin.ignore(numeric_limits<streamsize>::max(), '\n');
    cout << "Name: "; getline(cin, p.name);
    cout << "Price (GHS): "; cin >> p.price;
    p.stock = readInt("Stock: ");
    products.push_back(p); saveProducts();
    cout << "Added.\n";
}
void restock() {
    showProducts();
    Product *p = findProduct(readInt("Product ID: "));
    if (!p) { cout << "Not found.\n"; return; }
    p->stock += readInt("How many to add: ");
    saveProducts(); cout << "Stock is now " << p->stock << ".\n";
}
void makeSale() {
    double total = 0; vector<string> lines;
    while (true) {
        showProducts();
        int id = readInt("Product ID (0 to finish): ");
        if (id == 0) break;
        Product *p = findProduct(id);
        if (!p) { cout << "Not found.\n"; continue; }
        int qty = readInt("Quantity: ");
        if (qty <= 0 || qty > p->stock) { cout << "Only " << p->stock << " in stock.\n"; continue; }
        p->stock -= qty; double cost = qty * p->price; total += cost;
        ostringstream l; l << p->name << " x" << qty << " = " << fixed << setprecision(2) << cost;
        lines.push_back(l.str());
        ofstream(SALES_FILE, ios::app) << p->name << '|' << qty << '|' << cost << '\n';
    }
    if (lines.empty()) return;
    saveProducts();
    cout << "\n===== RECEIPT =====\n";
    for (auto &l : lines) cout << l << "\n";
    cout << "TOTAL: GHS " << fixed << setprecision(2) << total << "\n===================\n";
}
void salesReport() {
    ifstream in(SALES_FILE); string line; double sum = 0; int items = 0;
    while (getline(in, line)) {
        stringstream ss(line); string n, q, t;
        getline(ss, n, '|'); getline(ss, q, '|'); getline(ss, t, '|');
        items += stoi(q); sum += stod(t);
    }
    cout << "\nItems sold: " << items << "\nMoney made: GHS " << fixed << setprecision(2) << sum << "\n";
}
int main() {
    loadProducts();
    while (true) {
        cout << "\n--- Frame House Manager ---\n1. Show products\n2. Add product\n"
                "3. Restock\n4. Make a sale\n5. Sales report\n0. Exit\n";
        switch (readInt("Choose: ")) {
            case 1: showProducts(); break;
            case 2: addProduct(); break;
            case 3: restock(); break;
            case 4: makeSale(); break;
            case 5: salesReport(); break;
            case 0: saveProducts(); cout << "Goodbye!\n"; return 0;
            default: cout << "Choose 0 to 5.\n";
        }
    }
}

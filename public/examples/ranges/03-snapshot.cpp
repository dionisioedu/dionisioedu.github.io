#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> values{10, 20, 30};
    auto doubled = values
        | std::views::transform([](int n) { return n * 2; });
    std::vector<int> snapshot;
    for (int n : doubled) snapshot.push_back(n);

    values[0] = 99;
    std::cout << "view: ";
    for (int n : doubled) std::cout << n << ' ';
    std::cout << "\ncopy: ";
    for (int n : snapshot) std::cout << n << ' ';
    std::cout << '\n';
}

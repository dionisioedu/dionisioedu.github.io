#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> values{1, 2, 3, 4, 5, 6};
    auto even = [](int n) { return n % 2 == 0; };
    auto a = values | std::views::filter(even) | std::views::take(2);
    auto b = values | std::views::take(2) | std::views::filter(even);
    std::cout << "A: ";
    for (int n : a) std::cout << n << ' ';
    std::cout << "\nB: ";
    for (int n : b) std::cout << n << ' ';
    std::cout << '\n';
}

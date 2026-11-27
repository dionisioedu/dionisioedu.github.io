#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> latency_ms{8, 45, 12, 90, 30, 5};
    auto alerts = latency_ms
        | std::views::filter([](int ms) { return ms >= 30; })
        | std::views::transform([](int ms) { return ms * 1000; });

    for (int us : alerts) std::cout << us << ' ';
    std::cout << '\n';
}

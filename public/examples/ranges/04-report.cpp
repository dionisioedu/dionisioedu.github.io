#include <algorithm>
#include <cassert>
#include <iostream>
#include <ranges>
#include <string>
#include <vector>

struct Request {
    std::string route;
    int latency_ms;
    bool ok;
};

std::vector<Request> slowest(const std::vector<Request>& requests, int limit) {
    auto selected = requests | std::views::filter([limit](const Request& r) {
        return r.ok && r.latency_ms >= limit;
    });
    static_assert(!std::ranges::random_access_range<decltype(selected)>);
    // Experiment: uncomment the next line to inspect the constraint error.
    // std::ranges::sort(selected, std::ranges::greater{}, &Request::latency_ms);

    std::vector<Request> result;
    for (const auto& r : selected) result.push_back(r);
    std::ranges::sort(result, std::ranges::greater{}, &Request::latency_ms);
    return result;
}

int main() {
    const std::vector<Request> requests{
        {"/search", 120, true}, {"/login", 900, false},
        {"/feed", 75, true}, {"/checkout", 240, true}
    };
    auto result = slowest(requests, 100);
    assert(result.size() == 2);
    assert(result[0].route == "/checkout");
    assert(result[1].route == "/search");
    assert(slowest({}, 100).empty());
    assert(slowest(requests, 1000).empty());
    for (const auto& r : result | std::views::take(2))
        std::cout << r.route << ' ' << r.latency_ms << " ms\n";
}

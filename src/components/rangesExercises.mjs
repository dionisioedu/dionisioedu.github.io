const t = (pt, en) => ({ pt, en });
export const exercises = {
  filter: {
    title: t('Complete o filtro', 'Complete the filter'),
    prompt: t('Mantenha latências de pelo menos 30 ms. Escreva apenas a expressão que falta.', 'Keep latencies of at least 30 ms. Write only the missing expression.'),
    code: 'auto alerts = latency_ms\n    | std::views::filter([](int ms) {\n        return ________;\n    });',
    fields: [{ name: 'expression', label: t('Expressão de retorno', 'Return expression') }],
    hints: [t('Uma latência de 30 ms também deve entrar.', 'A latency of 30 ms must also be included.'), t('Compare ms com 30 usando um operador que inclua a igualdade.', 'Compare ms with 30 using an operator that includes equality.')],
    solution: 'ms >= 30',
    success: t('Isso! 30, 45 e 90 passam; 8, 12 e 5 ficam fora. Você incluiu corretamente o limite.', 'Exactly! 30, 45 and 90 pass; 8, 12 and 5 do not. You included the boundary correctly.'),
  },
  order: {
    title: t('Monte o pipeline', 'Build the pipeline'),
    prompt: t('A partir de 1, 2, 3, 4, 5, 6, obtenha os primeiros dois pares: 2 e 4. Escolha uma operação para cada etapa.', 'Starting with 1, 2, 3, 4, 5, 6, obtain the first two even numbers: 2 and 4. Choose an operation for each step.'),
    code: 'auto even = [](int n) { return n % 2 == 0; };\nauto result = values | ________ | ________;',
    fields: ['first', 'second'].map((name, i) => ({ name, label: t(`Etapa ${i + 1}`, `Step ${i + 1}`), options: [['filter', 'std::views::filter(even)'], ['take', 'std::views::take(2)']] })),
    hints: [t('Primeiro decida quais números são candidatos; depois limite quantos quer.', 'First decide which numbers qualify; then limit how many you want.'), t('take antes de filter só deixa o filtro examinar 1 e 2.', 'take before filter only lets the filter examine 1 and 2.')],
    solution: 'values | std::views::filter(even) | std::views::take(2)',
    success: t('Correto: filter seleciona os pares e take limita a dois. Resultado: 2 4.', 'Correct: filter selects even numbers and take limits them to two. Result: 2 4.'),
  },
  snapshot: {
    title: t('Preveja a saída', 'Predict the output'),
    prompt: t('A cópia já foi preenchida quando values[0] muda. Escolha o que cada travessia imprime.', 'The copy has already been filled when values[0] changes. Choose what each traversal prints.'),
    code: 'std::vector<int> values{10, 20, 30};\nauto doubled = values\n    | std::views::transform([](int n) { return n * 2; });\nstd::vector<int> snapshot;\nfor (int n : doubled) snapshot.push_back(n);\nvalues[0] = 99;\n// print doubled, then snapshot',
    fields: ['view', 'copy'].map(name => ({ name, label: t(name === 'view' ? 'Saída da view' : 'Saída da cópia', name === 'view' ? 'View output' : 'Copy output'), options: [['old', '20 40 60'], ['new', '198 40 60'], ['raw', '99 20 30']] })),
    hints: [t('A view consulta a origem ao ser percorrida. A cópia tem seus próprios valores.', 'The view reads its source during traversal. The copy has its own values.'), t('99 × 2 = 198. Mas a cópia foi feita antes da atribuição.', '99 × 2 = 198. But the copy was made before the assignment.')],
    solution: 'view: 198 40 60\ncopy: 20 40 60',
    success: t('Isso: a view reflete a mudança; o snapshot preserva os valores copiados. Lazy não significa congelado.', 'Exactly: the view reflects the change; the snapshot preserves the copied values. Lazy does not mean frozen.'),
  },
  capture: {
    title: t('Corrija a captura', 'Fix the capture'),
    prompt: t('A view possui a base temporária, mas precisa guardar o limite após o retorno. Complete o conteúdo dos colchetes com uma captura explícita.', 'The view owns the temporary base, but must retain the threshold after returning. Complete the brackets with an explicit capture.'),
    code: 'auto owned(int minimum) {\n    return std::vector<int>{10, 20, 30}\n        | std::views::filter([________](int n) {\n            return n >= minimum;\n        });\n}',
    fields: [{ name: 'capture', label: t('Conteúdo dos colchetes', 'Contents of the brackets') }],
    hints: [t('O parâmetro local deixa de existir quando a função retorna.', 'The local parameter ceases to exist when the function returns.'), t('Capture minimum por valor: o & criaria uma referência ao parâmetro local.', 'Capture minimum by value: & would create a reference to the local parameter.')],
    solution: 'minimum',
    success: t('Correto! A lambda guarda uma cópia do limite. Possuir a base não resolveria uma captura pendurada.', 'Correct! The lambda stores a copy of the threshold. Owning the base would not fix a dangling capture.'),
  },
  take: {
    title: t('Faça a chamada correta', 'Make the correct call'),
    prompt: t('result já está ordenado da requisição mais lenta para a mais rápida. Complete o adaptador para mostrar no máximo duas, sem alterar o vetor.', 'result is already sorted from slowest to fastest. Complete the adaptor to display at most two requests without modifying the vector.'),
    code: 'for (const auto& r : result | ________)\n    std::cout << r.route << "\\n";',
    fields: [{ name: 'call', label: t('Chamada do adaptador (inclua std::views::)', 'Adaptor call (include std::views::)') }],
    hints: [t('Você quer limitar a quantidade, não descartar os dois primeiros.', 'You want to limit the count, not discard the first two.'), t('Use take com a quantidade desejada entre parênteses.', 'Use take with the desired count in parentheses.')],
    solution: 'std::views::take(2)',
    success: t('Isso! take(2) apresenta até dois registros. Não desfaz nem reduz o custo da ordenação já realizada.', 'Exactly! take(2) presents at most two records. It does not undo or reduce the cost of the sorting already performed.'),
  },
};

export function checkAnswer(id, values) {
  const ex = exercises[id];
  if (!ex || ex.fields.some(f => !String(values[f.name] ?? '').trim())) return { kind: 'empty', message: t('Preencha cada lacuna antes de conferir.', 'Fill every blank before checking.') };
  const clean = value => String(value).replace(/\s+/g, '');
  let ok = false;
  let message = t('Essa forma não está entre as respostas reconhecidas. Use a forma simples pedida ou consulte as dicas; isto não é um diagnóstico do compilador.', 'This form is not among the recognized answers. Use the requested simple form or consult the hints; this is not a compiler diagnostic.');
  if (id === 'filter') {
    const answer = clean(values.expression).replace(/^\(([^()]*)\)$/, '$1');
    ok = ['ms>=30', '30<=ms', 'ms>29', '29<ms'].includes(answer);
    if (['ms>30', '30<ms'].includes(answer)) message = t('Quase: 30 ms também deve entrar. Qual operador inclui esse limite?', 'Almost: 30 ms must also pass. Which operator includes that boundary?');
    else if (!ok && /^(ms|\d+)(>=|<=|>|<|==|!=)(ms|\d+)$/.test(answer)) message = t('Confira três casos: 29 deve ficar fora; 30 e 31 devem entrar.', 'Check three cases: 29 must fail; 30 and 31 must pass.');
  } else if (id === 'order') {
    ok = values.first === 'filter' && values.second === 'take';
    message = values.first === values.second ? t('Use cada operação uma vez: selecionar e limitar têm papéis diferentes.', 'Use each operation once: selecting and limiting serve different purposes.') : t('Nessa ordem só aparece 2: take limita a origem a 1 e 2 antes do filtro. Inverta as etapas.', 'This order produces only 2: take limits the source to 1 and 2 before filtering. Reverse the steps.');
  } else if (id === 'snapshot') {
    ok = values.view === 'new' && values.copy === 'old';
    message = t('A view calcula novamente sobre a origem alterada; a cópia já guardou os valores antigos. Ambas contêm valores dobrados.', 'The view computes from the changed source; the copy already stored the old values. Both contain doubled values.');
  } else if (id === 'capture') {
    ok = ['minimum', 'minimum=minimum'].includes(clean(values.capture));
    if (clean(values.capture).includes('&')) message = t('A referência aponta para um parâmetro local que deixa de existir no retorno. Guarde o valor.', 'The reference points to a local parameter that ceases to exist on return. Store the value.');
  } else if (id === 'take') {
    ok = /^std::views::take\(2(?:[uU]|[lL]|ll|LL|[uU](?:[lL]|ll|LL)|(?:[lL]|ll|LL)[uU])?\)$/.test(clean(values.call));
    if (clean(values.call).includes('drop')) message = t('drop descarta os primeiros registros. Aqui queremos mantê-los e limitar a saída.', 'drop discards the first records. Here we want to keep them and limit the output.');
    else if (!ok && clean(values.call).includes('take')) message = t('Use std::views::take(2): o limite é de dois registros.', 'Use std::views::take(2): the limit is two records.');
  }
  return { kind: ok ? 'success' : 'retry', message: ok ? ex.success : message };
}

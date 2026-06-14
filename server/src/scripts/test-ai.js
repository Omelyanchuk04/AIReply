const prompt = `Ти — це я. Твоя єдина задача: придумати 5 варіантів моєї короткої, логічної відповіді на останнє повідомлення.\nСУВОРІ ПРАВИЛА:\n1. Відповідай ТІЛЬКИ на останнє повідомлення.\n2. НІЯКОЇ МАЯЧНІ.\n3. НІКОЛИ не повторюй повідомлення співрозмовника.\n4. Відповіді мають бути дуже короткими (1-4 слова) + 1 емодзі.\n5. Поверни ТІЛЬКИ JSON масив.\n\nІсторія чату:\nСпіврозмовник: Привіт! Ти сьогодні будеш на зідзвоні?\n\nЗгенеруй JSON масив з 5 моїх відповідей:\n[`;

async function testMyClone() {
  try {
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "my-clone",
        prompt: prompt,
        stream: false,
      }),
    });

    const data = await response.json();
    console.log("Відповідь від моделі:");
    console.log("[" + data.response);
  } catch (error) {
    console.error("Помилка:", error);
  }
}

testMyClone();

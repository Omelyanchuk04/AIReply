import matplotlib.pyplot as plt
import numpy as np
import os

# Створюємо папку для графіків, якщо її немає
os.makedirs("charts", exist_ok=True)

# Загальні налаштування шрифтів для дипломної
plt.rcParams.update({'font.size': 12, 'font.family': 'sans-serif'})

def draw_fig_3_7():
    """Рисунок 3.7 – Гістограма точності Top-K (Без Google)"""
    labels = ['Top-1', 'Top-3', 'Top-5']
    our_system = [60.0, 60.0, 80.0]

    x = np.arange(len(labels))
    width = 0.5  # Зробили стовпчики трохи ширшими, бо вони тепер одні

    fig, ax = plt.subplots(figsize=(8, 5))
    rects = ax.bar(x, our_system, width, color='#4A90E2', label='Розроблена система')

    ax.set_ylabel('Точність (%)')
    ax.set_title('Точність ранжування підказок розробленої системи (Top-K)')
    ax.set_xticks(x)
    ax.set_xticklabels(labels)
    ax.set_ylim(0, 100) # Шкала від 0 до 100% для об'єктивності
    ax.grid(axis='y', linestyle='--', alpha=0.7)
    
    # Додаємо цифри над стовпчиками
    ax.bar_label(rects, padding=3, fmt='%.1f%%')

    plt.tight_layout()
    plt.savefig('charts/fig_3_7_top_k.png', dpi=300)
    plt.close()
    print("✅ Оновлений Рисунок 3.7 збережено без аналогів.")

def draw_fig_3_8():
    """Рисунок 3.8 – Графік залежності перплексії від температури"""
    temperatures = [0.3, 0.7, 1.0]
    perplexity = [3.8, 7.0, 12.3]

    fig, ax = plt.subplots(figsize=(8, 5))
    ax.plot(temperatures, perplexity, marker='o', linestyle='-', color='#D0021B', linewidth=2, markersize=8)

    ax.set_xlabel('Температура генерації (T)')
    ax.set_ylabel('Перплексія (PP)')
    ax.set_title('Залежність перплексії моделі від температури')
    ax.set_xticks(temperatures)
    ax.grid(True, linestyle='--', alpha=0.7)

    for i, txt in enumerate(perplexity):
        ax.annotate(str(txt), (temperatures[i], perplexity[i]), textcoords="offset points", xytext=(0,10), ha='center')

    plt.tight_layout()
    plt.savefig('charts/fig_3_8_perplexity.png', dpi=300)
    plt.close()
    print("✅ Рисунок 3.8 збережено.")

def draw_fig_3_9():
    """Рисунок 3.9 – Пропускна здатність (Throughput)"""
    labels = ['Llama 3.1 (FP16)', 'Llama 3.1 (Q8)', 'Llama 3.1 (Q4)']
    throughput = [9.3, 14.1, 25.0]

    fig, ax = plt.subplots(figsize=(8, 5))
    rects = ax.bar(labels, throughput, color=['#A5D6A7', '#81C784', '#4CAF50'], width=0.4)

    ax.set_ylabel('Пропускна здатність (токенів/с)')
    ax.set_title('Вплив квантування ваг на швидкість генерації')
    ax.grid(axis='y', linestyle='--', alpha=0.7)

    ax.bar_label(rects, padding=3, fmt='%.1f')

    plt.tight_layout()
    plt.savefig('charts/fig_3_9_throughput.png', dpi=300)
    plt.close()
    print("✅ Рисунок 3.9 збережено.")

def draw_fig_3_10():
    """Рисунок 3.10 – Вплив глибини контексту на ROUGE-L"""
    k_values = [1, 5, 10, 15]
    rouge_l = [0.33, 0.44, 0.48, 0.49]

    fig, ax = plt.subplots(figsize=(8, 5))
    ax.plot(k_values, rouge_l, marker='s', linestyle='-', color='#F5A623', linewidth=2, markersize=8)

    ax.set_xlabel('Глибина контекстного вікна (k повідомлень)')
    ax.set_ylabel('Метрика ROUGE-L')
    ax.set_title('Залежність релевантності відповідей від глибини історії')
    ax.set_xticks(k_values)
    ax.grid(True, linestyle='--', alpha=0.7)

    for i, txt in enumerate(rouge_l):
        ax.annotate(f"{txt:.2f}", (k_values[i], rouge_l[i]), textcoords="offset points", xytext=(0,10), ha='center')

    plt.tight_layout()
    plt.savefig('charts/fig_3_10_context.png', dpi=300)
    plt.close()
    print("✅ Рисунок 3.10 збережено.")

if __name__ == "__main__":
    print("🎨 Регенерація графіків у суто внутрішньому форматі системи...\n")
    draw_fig_3_7()
    draw_fig_3_8()
    draw_fig_3_9()
    draw_fig_3_10()
    print("\n🎉 Усі оновлені графіки успішно експортовано в 'charts/'.")
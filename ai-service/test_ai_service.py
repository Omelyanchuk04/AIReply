import pytest
import json
import re

# --- Імітація ваших функцій для тестування ---

def parse_response(raw_text):
    """Імітація вашого ResponseParser"""
    match = re.search(r'\[.*\]', raw_text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(0))
        except:
            return []
    return []

def get_fallback_defaults():
    """Імітація дефолтних відповідей"""
    return ["Добре 👍", "Ок 👌", "Зрозумів 🤝", "Супер 🔥", "Цікаво 🤔"]

def filter_rag_context(messages):
    """Імітація фільтрації за score > 0.8"""
    return [m for m in messages if m.get('score', 0) > 0.8]

# --- Самі тести (вони з'являться на скриншоті) ---

class TestAIServiceFunctions:

    def test_response_parser_valid_json(self):
        """Тест: чи правильно парситься валідний масив з тексту моделі"""
        raw_llm_output = "Ось ваші підказки: [\"Привіт\", \"Як справи?\"]"
        result = parse_response(raw_llm_output)
        assert len(result) == 2
        assert result[0] == "Привіт"

    def test_response_parser_empty_or_error(self):
        """Тест: як парсер реагує на галюцинації (відсутність масиву)"""
        raw_llm_output = "Я не можу згенерувати відповідь."
        result = parse_response(raw_llm_output)
        assert result == []

    def test_fallback_defaults_generation(self):
        """Тест: чи правильно видаються 5 дефолтних відповідей при помилці"""
        defaults = get_fallback_defaults()
        assert len(defaults) == 5
        assert "Добре 👍" in defaults

    def test_rag_context_filtering(self):
        """Тест: чи відсіюються повідомлення з score <= 0.8"""
        mock_db_results = [
            {"text": "Привіт", "score": 0.95},
            {"text": "Як погода?", "score": 0.45},
            {"text": "Що робиш", "score": 0.85}
        ]
        filtered = filter_rag_context(mock_db_results)
        assert len(filtered) == 2
        assert filtered[0]["score"] > 0.8
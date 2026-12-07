/**
 * @brief Перемішує елементи масиву у випадковому порядку.
 * @param array Масив елементів для перемішування
 * @return Новий масив із елементами початкового масиву в випадковому порядку
 */
export function shuffle(array) {
  const result = array.slice();

  for (let i = result.length - 1; i > 0; i--) {
    const random = new Uint32Array(1);
    crypto.getRandomValues(random);

    const j = random[0] % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

/**
 * @brief Перевіряє, чи вибрана відповідь є правильною.
 * @param question Об'єкт запитання з одним із форматів правильної відповіді
 * @param selectedAnswer Об'єкт вибраної відповіді
 * @return true, якщо вибрана відповідь відповідає правильній
 */
export function isCorrect(question, selectedAnswer) {
  if (Object.prototype.hasOwnProperty.call(question, 'correctAnswerId')) {
    return selectedAnswer.answerId === question.correctAnswerId;
  }
  if (typeof question.correct === 'string') {
    return selectedAnswer.id === question.correct;
  }
  return selectedAnswer.correct === true;
}

/**
 * @brief Рахує кількість правильних результатів.
 * @param results Масив булевих значень або перевірок відповідей
 * @return Кількість значень зі значенням true
 */
export function calculateScore(results) {
  return results.filter(Boolean).length;
}

/**
 * @brief Рахує відсоток та формує підсумок раунду.
 * @param score Кількість правильних відповідей
 * @param total Кількість питань у раунді
 * @return Об'єкт { score, total, percent }; percent дорівнює 0, якщо total дорівнює 0
 */
export function calcResult(score, total) {
  return {
    score: score,
    total: total,
    percent: total > 0 ? Math.round(score / total * 100) : 0
  };
}

/**
 * @brief Перевіряє структуру банку запитань і його варіантів відповіді.
 * @param questions Масив запитань для перевірки
 * @return true, якщо масив і всі запитання мають коректний текст, варіанти та правильну відповідь
 */
export function isValidQuestionBank(questions) {
  return Array.isArray(questions) && questions.every((question) => {
    if (!question || typeof question.text !== 'string' || !question.text.trim()) return false;
    if (!Array.isArray(question.options) || question.options.length < 2) return false;
    if (!question.options.every((option) => option && typeof option.text === 'string' && option.text.trim())) return false;

    if (typeof question.correct === 'string') {
      return question.options.every((option) => typeof option.id === 'string' && option.id) &&
        question.options.some((option) => option.id === question.correct);
    }
    if (Object.prototype.hasOwnProperty.call(question, 'correctAnswerId')) {
      return question.options.every((option) => option.answerId != null) &&
        question.options.some((option) => option.answerId === question.correctAnswerId);
    }
    return question.options.some((option) => option && option.correct === true);
  });
}

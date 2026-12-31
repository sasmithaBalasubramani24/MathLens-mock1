import { SAMPLE_PROBLEMS } from '../data/sampleProblems';

const MOCK_OCR_RESULTS = SAMPLE_PROBLEMS.map((problem, index) => ({
  id: problem.id,
  text: problem.question,
  topic: problem.topic,
  difficulty: problem.difficulty,
  confidence: Number((0.97 - index * 0.02).toFixed(2)),
  problem,
}));

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Picks a deterministic mock OCR result based on the image URI or an explicit mockIndex.
 */
function selectMockResult(imageUri, mockIndex) {
  if (typeof mockIndex === 'number' && MOCK_OCR_RESULTS[mockIndex]) {
    return MOCK_OCR_RESULTS[mockIndex];
  }

  const uri = String(imageUri || '').toLowerCase();
  if (uri.includes('triangle') || uri.includes('geom')) {
    return MOCK_OCR_RESULTS[1];
  }
  if (uri.includes('quad') || uri.includes('x2')) {
    return MOCK_OCR_RESULTS[2];
  }
  if (uri.includes('calc') || uri.includes('deriv')) {
    return MOCK_OCR_RESULTS[3];
  }
  if (uri.includes('stat') || uri.includes('mean')) {
    return MOCK_OCR_RESULTS[4];
  }
  if (uri.includes('percent') || uri.includes('sale')) {
    return MOCK_OCR_RESULTS[5];
  }

  // Deterministic hash fallback across mock results
  let hash = 0;
  for (let i = 0; i < uri.length; i += 1) {
    hash = (hash + uri.charCodeAt(i)) % MOCK_OCR_RESULTS.length;
  }
  return MOCK_OCR_RESULTS[hash] || MOCK_OCR_RESULTS[0];
}

/**
 * Extracts mathematical text from an image URI.
 * Currently uses mock responses and can be swapped for a live OCR API later.
 *
 * @param {string} imageUri
 * @param {{ delayMs?: number, mockIndex?: number, simulateError?: boolean }} [options]
 * @returns {Promise<{
 *   text: string,
 *   confidence: number,
 *   topic: string,
 *   difficulty: string,
 *   problem: object,
 *   imageUri: string,
 *   source: 'mock',
 * }>}
 */
export async function extractMathText(imageUri, options = {}) {
  const { delayMs = 800, mockIndex, simulateError = false } = options;

  if (!imageUri || typeof imageUri !== 'string') {
    throw new Error('A valid image URI is required for OCR.');
  }

  if (delayMs > 0) {
    await sleep(delayMs);
  }

  if (simulateError) {
    throw new Error(
      'Could not read mathematical text from the image. Please retake in better lighting.'
    );
  }

  const matched = selectMockResult(imageUri, mockIndex);

  return {
    text: matched.text,
    confidence: matched.confidence,
    topic: matched.topic,
    difficulty: matched.difficulty,
    problem: {
      ...matched.problem,
      image: imageUri,
    },
    imageUri,
    source: 'mock',
  };
}

export const recogniseMathFromImage = extractMathText;

export default {
  extractMathText,
  recogniseMathFromImage,
};

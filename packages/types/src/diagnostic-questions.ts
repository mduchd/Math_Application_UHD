import type { AssessmentQuestion } from './assessment';

export const DIAGNOSTIC_QUESTIONS: readonly AssessmentQuestion[] = [
  {
    id: 'q1',
    questionText: 'Tính: 25 + 38 = ?',
    audioPrompt: 'Hãy tính xem: hai mươi lăm cộng ba mươi tám bằng bao nhiêu?',
    options: [
      { id: 'opt_a', text: '53' },
      { id: 'opt_b', text: '63' },
      { id: 'opt_c', text: '62' },
      { id: 'opt_d', text: '73' },
    ],
    correctOptionId: 'opt_b',
    explanation: 'Ta có: 25 + 38 = (20 + 30) + (5 + 8) = 50 + 13 = 63.',
    difficulty: 'BASIC',
  },
  {
    id: 'q2',
    questionText: 'Bạn Lan có 15 viên kẹo, Lan cho Mai 4 viên và cho Hùng 3 viên. Hỏi Lan còn lại bao nhiêu viên kẹo?',
    audioPrompt: 'Bạn Lan có 15 viên kẹo, cho Mai 4 viên và cho Hùng 3 viên. Hỏi Lan còn lại mấy viên?',
    options: [
      { id: 'opt_a', text: '7 viên' },
      { id: 'opt_b', text: '8 viên' },
      { id: 'opt_c', text: '9 viên' },
      { id: 'opt_d', text: '10 viên' },
    ],
    correctOptionId: 'opt_b',
    explanation: 'Tổng số kẹo Lan đã cho là: 4 + 3 = 7 viên. Số kẹo Lan còn lại là: 15 - 7 = 8 viên.',
    difficulty: 'APPLIED',
  },
  {
    id: 'q3-perimeter',
    questionText: 'Hình chữ nhật dài 6 cm, rộng 4 cm. Chu vi hình chữ nhật là bao nhiêu?',
    audioPrompt: 'Hình chữ nhật dài sáu xăng-ti-mét, rộng bốn xăng-ti-mét. Chu vi hình chữ nhật là bao nhiêu?',
    options: [
      { id: 'opt_a', text: '10 cm' },
      { id: 'opt_b', text: '20 cm' },
      { id: 'opt_c', text: '24 cm' },
      { id: 'opt_d', text: '28 cm' },
    ],
    correctOptionId: 'opt_b',
    explanation: 'Cộng chiều dài với chiều rộng rồi nhân với 2. Chu vi là (6 + 4) × 2 = 20 cm.',
    difficulty: 'BASIC',
  },
  {
    id: 'q4',
    questionText: 'Tìm quy luật và điền số tiếp theo vào dãy: 2, 4, 8, 16, ...',
    audioPrompt: 'Tìm số tiếp theo trong dãy số: 2, 4, 8, 16',
    options: [
      { id: 'opt_a', text: '24' },
      { id: 'opt_b', text: '30' },
      { id: 'opt_c', text: '32' },
      { id: 'opt_d', text: '64' },
    ],
    correctOptionId: 'opt_c',
    explanation: 'Quy luật: Mỗi số sau gấp đôi số liền trước. 16 x 2 = 32.',
    difficulty: 'ADVANCED',
  },
];

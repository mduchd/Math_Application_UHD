export interface SampleLesson {
  id: string;
  title: string;
  introduction: string;
  steps: string[];
  example: string;
  answer: string;
}

// Nội dung tham khảo để dùng thử; sẽ thay thế hoặc bổ sung khi có SGK được duyệt.
export const sampleLessons: SampleLesson[] = [
  {
    id: 'addition', title: 'Cộng hai số có hai chữ số',
    introduction: 'Mình cộng từng hàng, bắt đầu từ hàng đơn vị.',
    steps: ['Đặt các chữ số cùng hàng thẳng cột.', 'Cộng hàng đơn vị trước. Nếu tổng từ 10 trở lên, viết chữ số hàng đơn vị và nhớ sang hàng chục.', 'Cộng hàng chục và số nhớ nếu có.'],
    example: 'Tính 25 + 38.', answer: '5 + 8 = 13: viết 3, nhớ 1. 2 + 3 + 1 = 6. Vậy 25 + 38 = 63.',
  },
  {
    id: 'subtraction', title: 'Trừ hai số có hai chữ số',
    introduction: 'Mình trừ từng hàng, bắt đầu từ hàng đơn vị.',
    steps: ['Đặt các chữ số cùng hàng thẳng cột.', 'Trừ hàng đơn vị. Nếu chữ số trên nhỏ hơn chữ số dưới, đổi một chục thành mười đơn vị.', 'Trừ hàng chục còn lại.'],
    example: 'Tính 53 − 21.', answer: '3 − 1 = 2 và 5 − 2 = 3. Vậy 53 − 21 = 32.',
  },
  {
    id: 'missing-addend', title: 'Tìm số hạng chưa biết',
    introduction: 'Trong phép cộng, mình có thể tìm số hạng chưa biết bằng phép trừ.',
    steps: ['Xác định tổng và số hạng đã biết.', 'Lấy tổng trừ số hạng đã biết.', 'Thử lại bằng cách cộng số vừa tìm với số hạng đã biết.'],
    example: 'Tìm số trong ô: □ + 8 = 17.', answer: '17 − 8 = 9. Thử lại: 9 + 8 = 17. Vậy số cần tìm là 9.',
  },
];

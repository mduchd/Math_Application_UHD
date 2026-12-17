import type { AssessmentQuestion, DiagnosticTopic, ProficiencyLevel } from './assessment';

type Choices = readonly [string, string, string, string];

const optionIds = ['opt_a', 'opt_b', 'opt_c', 'opt_d'] as const;

function question(
  id: string,
  topic: DiagnosticTopic,
  difficulty: ProficiencyLevel,
  questionText: string,
  audioPrompt: string,
  choices: Choices,
  correctIndex: 0 | 1 | 2 | 3,
  explanation: string,
): AssessmentQuestion {
  return {
    id: `g4-${id}`,
    topic,
    difficulty,
    questionText,
    audioPrompt,
    explanation,
    options: choices.map((text, index) => ({ id: optionIds[index], text })),
    correctOptionId: optionIds[correctIndex],
  };
}

/**
 * Đề khảo sát đầu vào Toán 4 (bám chương trình GDPT 2018): 5 mảng, mỗi mảng 3 câu theo 3 mức.
 * Câu dễ đứng trước để bé vào bài không bị ngợp.
 * Phân số viết dạng "3/4"; giao diện tự vẽ thành phân số có gạch ngang.
 */
export const GRADE_4_DIAGNOSTIC_QUESTIONS: readonly AssessmentQuestion[] = [
  // Cơ bản
  question('numbers-1', 'NUMBERS', 'BASIC',
    'Số "ba triệu hai trăm linh năm nghìn bốn trăm" được viết là:',
    'Số ba triệu hai trăm linh năm nghìn bốn trăm được viết là số nào?',
    ['3 250 400', '3 205 400', '3 205 040', '325 400'], 1,
    'Lớp triệu là 3, lớp nghìn là 205, lớp đơn vị là 400. Ghép lại ta được 3 205 400.'),
  question('operations-1', 'OPERATIONS', 'BASIC',
    'Đặt tính rồi tính: 236 × 24 = ?',
    'Đặt tính rồi tính: hai trăm ba mươi sáu nhân hai mươi tư bằng bao nhiêu?',
    ['5 664', '1 416', '5 564', '4 720'], 0,
    '236 × 4 = 944 và 236 × 20 = 4 720. Cộng hai tích riêng: 944 + 4 720 = 5 664. Nhớ viết tích riêng thứ hai lùi sang trái một cột nhé.'),
  question('fractions-1', 'FRACTIONS', 'BASIC',
    'Rút gọn phân số 18/24 thành phân số tối giản:',
    'Rút gọn phân số mười tám phần hai mươi tư thành phân số tối giản.',
    ['9/12', '6/8', '3/4', '2/3'], 2,
    'Chia cả tử số và mẫu số cho 6: 18 : 6 = 3 và 24 : 6 = 4. Vậy phân số tối giản là 3/4.'),
  question('geometry-1', 'GEOMETRY', 'BASIC',
    'Một góc có số đo 120°. Đó là góc gì?',
    'Một góc có số đo một trăm hai mươi độ. Đó là góc gì?',
    ['Góc nhọn', 'Góc vuông', 'Góc bẹt', 'Góc tù'], 3,
    'Góc tù lớn hơn góc vuông (90°) và bé hơn góc bẹt (180°). 120° nằm giữa hai số đó nên là góc tù.'),
  question('word-1', 'WORD_PROBLEMS', 'BASIC',
    'An, Bình và Chi hái được lần lượt 12, 15 và 21 quả cam. Trung bình mỗi bạn hái được bao nhiêu quả?',
    'An, Bình và Chi hái được lần lượt mười hai, mười lăm và hai mươi mốt quả cam. Trung bình mỗi bạn hái được bao nhiêu quả?',
    ['15 quả', '16 quả', '18 quả', '48 quả'], 1,
    'Cả ba bạn hái được 12 + 15 + 21 = 48 quả. Trung bình mỗi bạn hái được 48 : 3 = 16 quả.'),

  // Vận dụng
  question('numbers-2', 'NUMBERS', 'APPLIED',
    'Làm tròn số 476 528 đến hàng chục nghìn, ta được:',
    'Làm tròn số bốn trăm bảy mươi sáu nghìn năm trăm hai mươi tám đến hàng chục nghìn, ta được số nào?',
    ['470 000', '477 000', '500 000', '480 000'], 3,
    'Muốn làm tròn đến hàng chục nghìn, mình nhìn chữ số hàng nghìn. Chữ số đó là 6 (từ 5 trở lên) nên làm tròn lên thành 480 000.'),
  question('operations-2', 'OPERATIONS', 'APPLIED',
    'Tính: 8 736 : 42 = ?',
    'Tính: tám nghìn bảy trăm ba mươi sáu chia bốn mươi hai bằng bao nhiêu?',
    ['28', '218', '208', '280'], 2,
    '87 chia 42 được 2, dư 3. Hạ 3 được 33, bé hơn 42 nên viết 0 ở thương. Hạ 6 được 336, chia 42 được 8. Thương là 208.'),
  question('fractions-2', 'FRACTIONS', 'APPLIED',
    'Tính: 2/3 + 1/6 = ?',
    'Tính: hai phần ba cộng một phần sáu bằng bao nhiêu?',
    ['5/6', '3/9', '3/6', '5/9'], 0,
    'Quy đồng mẫu số: 2/3 = 4/6. Vậy 4/6 + 1/6 = 5/6. Mình không cộng hai mẫu số với nhau nhé.'),
  question('geometry-2', 'GEOMETRY', 'APPLIED',
    'Một xe tải chở 3 tấn 5 tạ gạo. Xe đó chở bao nhiêu ki-lô-gam gạo?',
    'Một xe tải chở ba tấn năm tạ gạo. Xe đó chở bao nhiêu ki lô gam gạo?',
    ['350 kg', '3 500 kg', '3 050 kg', '35 kg'], 1,
    '1 tấn = 1 000 kg và 1 tạ = 100 kg. Vậy 3 tấn 5 tạ = 3 000 kg + 500 kg = 3 500 kg.'),
  question('word-2', 'WORD_PROBLEMS', 'APPLIED',
    'Mua 5 quyển vở hết 40 000 đồng. Mua 8 quyển vở như thế hết bao nhiêu tiền?',
    'Mua năm quyển vở hết bốn mươi nghìn đồng. Mua tám quyển vở như thế hết bao nhiêu tiền?',
    ['43 000 đồng', '48 000 đồng', '320 000 đồng', '64 000 đồng'], 3,
    'Rút về đơn vị: một quyển vở giá 40 000 : 5 = 8 000 đồng. Tám quyển hết 8 000 × 8 = 64 000 đồng.'),

  // Vận dụng cao
  question('numbers-3', 'NUMBERS', 'ADVANCED',
    'Từ bốn chữ số 0, 3, 7, 9, lập số lớn nhất và số bé nhất có bốn chữ số khác nhau. Hiệu của hai số đó là:',
    'Từ bốn chữ số không, ba, bảy, chín, lập số lớn nhất và số bé nhất có bốn chữ số khác nhau. Hiệu của hai số đó là bao nhiêu?',
    ['6 651', '9 351', '6 751', '12 809'], 0,
    'Số lớn nhất là 9 730. Số bé nhất là 3 079, vì chữ số 0 không được đứng đầu. Hiệu là 9 730 - 3 079 = 6 651.'),
  question('operations-3', 'OPERATIONS', 'ADVANCED',
    'Tính bằng cách thuận tiện: 125 × 37 × 8 = ?',
    'Tính bằng cách thuận tiện: một trăm hai mươi lăm nhân ba mươi bảy nhân tám bằng bao nhiêu?',
    ['3 700', '4 625', '37 000', '370 000'], 2,
    'Đổi chỗ để nhân 125 với 8 trước: 125 × 8 = 1 000. Sau đó 1 000 × 37 = 37 000.'),
  question('fractions-3', 'FRACTIONS', 'ADVANCED',
    'Lớp 4A có 36 học sinh, trong đó 4/9 số học sinh là nam. Lớp 4A có bao nhiêu học sinh nữ?',
    'Lớp bốn A có ba mươi sáu học sinh, trong đó bốn phần chín số học sinh là nam. Lớp bốn A có bao nhiêu học sinh nữ?',
    ['16 bạn', '27 bạn', '32 bạn', '20 bạn'], 3,
    'Số học sinh nam là 36 × 4/9 = 16 bạn. Số học sinh nữ là 36 - 16 = 20 bạn. Đọc kỹ xem đề hỏi nam hay nữ nhé.'),
  question('geometry-3', 'GEOMETRY', 'ADVANCED',
    'Mảnh vườn hình chữ nhật có chu vi 48 m, chiều dài hơn chiều rộng 6 m. Diện tích mảnh vườn là:',
    'Mảnh vườn hình chữ nhật có chu vi bốn mươi tám mét, chiều dài hơn chiều rộng sáu mét. Diện tích mảnh vườn là bao nhiêu?',
    ['144 m²', '135 m²', '567 m²', '108 m²'], 1,
    'Nửa chu vi là 48 : 2 = 24 m. Chiều dài là (24 + 6) : 2 = 15 m, chiều rộng là 15 - 6 = 9 m. Diện tích là 15 × 9 = 135 m².'),
  question('word-3', 'WORD_PROBLEMS', 'ADVANCED',
    'Hai thùng có tất cả 120 lít dầu. Nếu chuyển 10 lít từ thùng thứ nhất sang thùng thứ hai thì hai thùng bằng nhau. Lúc đầu thùng thứ nhất có bao nhiêu lít?',
    'Hai thùng có tất cả một trăm hai mươi lít dầu. Nếu chuyển mười lít từ thùng thứ nhất sang thùng thứ hai thì hai thùng bằng nhau. Lúc đầu thùng thứ nhất có bao nhiêu lít?',
    ['65 lít', '60 lít', '70 lít', '50 lít'], 2,
    'Sau khi chuyển, mỗi thùng có 120 : 2 = 60 lít. Thùng thứ nhất đã cho đi 10 lít, nên lúc đầu nó có 60 + 10 = 70 lít.'),
];

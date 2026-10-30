export interface SkillScenario {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
export interface SkillPath {
  id: string;
  title: string;
  intro: string;
  scenarios: SkillScenario[];
  sources: { label: string; href: string }[];
}

export const skillPaths: SkillPath[] = [
  {
    id: 'fire', title: 'Cùng lính cứu hỏa',
    intro: 'Tập nhận biết nguy hiểm và tìm người lớn giúp đỡ khi có cháy.',
    scenarios: [
      { question: 'Bạn thấy khói và nghe chuông báo cháy. Bạn nên làm gì?', options: ['Báo người lớn và nhanh chóng đi theo lối thoát an toàn', 'Trốn vào tủ và chờ', 'Ở lại để tìm đồ chơi'], correctIndex: 0, explanation: 'Hãy báo người lớn, rời khỏi nơi nguy hiểm theo lối thoát và không quay lại bên trong.' },
      { question: 'Bạn nhìn thấy bật lửa ở nhà. Bạn nên làm gì?', options: ['Thử bật lên một lần', 'Để nguyên và báo người lớn', 'Mang vào phòng ngủ'], correctIndex: 1, explanation: 'Bật lửa và diêm không phải đồ chơi. Hãy để người lớn xử lý.' },
    ],
    sources: [{ label: 'Hướng dẫn an toàn cháy cho trẻ em của FEMA', href: 'https://www.ready.gov/sites/default/files/2020-08/ready_emergency-preparedness-curriculum-grades-3-5.pdf' }],
  },
  {
    id: 'traffic', title: 'Em làm bé ngoan trên đường',
    intro: 'Quan sát đường và thực hành đi cùng người lớn an toàn.',
    scenarios: [
      { question: 'Trước khi cùng người lớn qua đường, bạn cần làm gì?', options: ['Chạy nhanh qua ngay', 'Dừng lại, quan sát hai phía và lắng nghe xe', 'Chỉ nhìn vào điện thoại'], correctIndex: 1, explanation: 'Cùng người lớn chọn nơi qua đường phù hợp, dừng lại, nhìn hai phía và lắng nghe trước khi đi.' },
      { question: 'Khi đi xe máy cùng người lớn, bạn nên làm gì?', options: ['Đội mũ bảo hiểm phù hợp và cài quai', 'Không cần đội mũ nếu đi gần', 'Đùa nghịch trên xe'], correctIndex: 0, explanation: 'Mũ bảo hiểm vừa đầu và cài quai đúng giúp bảo vệ bạn khi đi xe máy.' },
    ],
    sources: [{ label: 'Lời khuyên an toàn giao thông của UNICEF Việt Nam', href: 'https://www.unicef.org/vietnam/vi/loi-khuyen-an-toan-giao-thong-duong-bo' }],
  },
  {
    id: 'health', title: 'Cùng bác sĩ chăm sóc sức khỏe',
    intro: 'Tập bảo vệ bản thân và nhờ người lớn giúp khi có việc khẩn cấp.',
    scenarios: [
      { question: 'Bạn thấy một người gặp nguy hiểm dưới nước. Bạn nên làm gì?', options: ['Tự nhảy xuống cứu ngay', 'Gọi người lớn và nhờ gọi cứu hộ', 'Bỏ đi mà không báo ai'], correctIndex: 1, explanation: 'Hãy giữ mình ở nơi an toàn, gọi người lớn và nhờ họ liên hệ cứu hộ. Không tự nhảy xuống nước.' },
      { question: 'Khi cơ thể khó chịu hoặc bị đau, bạn nên làm gì?', options: ['Nói với người lớn tin cậy để được giúp đỡ', 'Tự lấy thuốc của người khác uống', 'Giấu chuyện và không nói với ai'], correctIndex: 0, explanation: 'Hãy nói rõ với người lớn tin cậy. Không tự dùng thuốc khi chưa có hướng dẫn phù hợp.' },
      { question: 'Một người muốn chạm vào vùng riêng tư của bạn khiến bạn khó chịu. Bạn nên làm gì?', options: ['Nói không, rời đi và báo người lớn tin cậy', 'Giữ bí mật vì người đó yêu cầu', 'Đi theo người đó đến nơi vắng'], correctIndex: 0, explanation: 'Cơ thể của bạn là của bạn. Hãy tìm người lớn tin cậy và kể lại để được bảo vệ.' },
    ],
    sources: [
      { label: 'Hướng dẫn phòng tránh đuối nước của WHO', href: 'https://www.who.int/publications/i/item/9789240046726' },
      { label: 'An toàn cơ thể cho trẻ em của UNICEF', href: 'https://www.unicef.org/asia-pacific/place-for-parents/positive-parenting-tips-6-10' },
    ],
  },
];

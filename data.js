// ===== CẤU HÌNH FIREBASE THẬT (cham-lo-tet-hue-2027) =====
const firebaseConfig = {
  apiKey: "AIzaSyASSy2RHTTAUgwomPvqjDyS_cyNQlTsrok",
  authDomain: "cham-lo-tet-hue-2027.firebaseapp.com",
  databaseURL: "https://cham-lo-tet-hue-2027-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "cham-lo-tet-hue-2027",
  storageBucket: "cham-lo-tet-hue-2027.firebasestorage.app",
  messagingSenderId: "520651134215",
  appId: "1:520651134215:web:654e41e647b92df53861a2"
};

const STORAGE_KEY = 'congdoan_tet_2027_data';
const SESSION_KEY = 'congdoan_tet_2027_session';

const HAS_FIREBASE_CONFIG =
  typeof firebase !== 'undefined' &&
  firebaseConfig.apiKey &&
  !firebaseConfig.apiKey.includes('DAN_API_KEY') &&
  firebaseConfig.databaseURL &&
  !firebaseConfig.databaseURL.includes('DAN_PROJECT_ID');

let rtdb = null;
if (HAS_FIREBASE_CONFIG) {
  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    rtdb = firebase.database();
  } catch (err) {
    console.warn('Chưa khởi tạo được Firebase, tạm dùng localStorage:', err);
    rtdb = null;
  }
}

function toAsciiSlug(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

// Danh sách 499 đơn vị CĐCS/NĐCS + 1 tài khoản điều hành TP. Huế
const ACCOUNTS = [
  { username: "TH_001", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường Cao đẳng Huế", unit: "Trường Cao đẳng Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_002", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Y tế Thuận Hóa", unit: "Trung tâm Y tế Thuận Hóa", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_003", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Kiểm soát Bệnh tật thành phố Huế", unit: "Trung tâm Kiểm soát Bệnh tật thành phố Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_004", password: '123456', role: 'cdcs', fullName: "Cán bộ Báo và Phát thanh, truyền hình Huế", unit: "Báo và Phát thanh, truyền hình Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_005", password: '123456', role: 'cdcs', fullName: "Cán bộ Bệnh viện Lão khoa - Phục hồi chức năng thành phố Huế", unit: "Bệnh viện Lão khoa - Phục hồi chức năng thành phố Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_006", password: '123456', role: 'cdcs', fullName: "Cán bộ Học viện âm nhạc Huế", unit: "Học viện âm nhạc Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_007", password: '123456', role: 'cdcs', fullName: "Cán bộ Bệnh viện Răng hàm mặt Huế", unit: "Bệnh viện Răng hàm mặt Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_008", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm công nghệ thông tin thành phố Huế", unit: "Trung tâm công nghệ thông tin thành phố Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_009", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Văn hóa - Điện ảnh thành phố Huế", unit: "Trung tâm Văn hóa - Điện ảnh thành phố Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_010", password: '123456', role: 'cdcs', fullName: "Cán bộ Đoàn Bóng đá Huế", unit: "Đoàn Bóng đá Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_011", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường Chính trị Nguyễn Chí Thanh", unit: "Trường Chính trị Nguyễn Chí Thanh", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_012", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Thể thao thành phố Huế", unit: "Trung tâm Thể thao thành phố Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_013", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban Quản lý Dự án Đầu tư Xây dựng công trình giao thông thành phố Huế", unit: "Ban Quản lý Dự án Đầu tư Xây dựng công trình giao thông thành phố Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_014", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm đăng kiểm xe cơ giới Thừa Thiên Huế", unit: "Trung tâm đăng kiểm xe cơ giới Thừa Thiên Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_015", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Kiểm nghiệm thuốc, mỹ phẩm, thực phẩm Thành phố Huế", unit: "Trung tâm Kiểm nghiệm thuốc, mỹ phẩm, thực phẩm Thành phố Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_016", password: '123456', role: 'cdcs', fullName: "Cán bộ Viện Quy Hoạch Xây dựng", unit: "Viện Quy Hoạch Xây dựng", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_017", password: '123456', role: 'cdcs', fullName: "Cán bộ Liên đoàn Lao động thành phố Huế", unit: "Liên đoàn Lao động thành phố Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_018", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Cấp cứu 115", unit: "Trung tâm Cấp cứu 115", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_019", password: '123456', role: 'cdcs', fullName: "Cán bộ BQL Chợ An Cựu", unit: "BQL Chợ An Cựu", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_020", password: '123456', role: 'cdcs', fullName: "Cán bộ Quỹ Đầu tư phát triển thành phố Huế", unit: "Quỹ Đầu tư phát triển thành phố Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_021", password: '123456', role: 'cdcs', fullName: "Cán bộ Nhà Xuất bản Thuận Hóa", unit: "Nhà Xuất bản Thuận Hóa", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_022", password: '123456', role: 'cdcs', fullName: "Cán bộ BQL Chợ Bến Ngự", unit: "BQL Chợ Bến Ngự", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_023", password: '123456', role: 'cdcs', fullName: "Cán bộ BQL Chợ Trường An", unit: "BQL Chợ Trường An", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_024", password: '123456', role: 'cdcs', fullName: "Cán bộ Phòng Công chứng số 1 thành phố Huế", unit: "Phòng Công chứng số 1 thành phố Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_025", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường MN Ánh Dương", unit: "Trường MN Ánh Dương", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_026", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường MN Hoa Hồng", unit: "Trường MN Hoa Hồng", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_027", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường MN Việt Hương", unit: "Trường MN Việt Hương", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_028", password: '123456', role: 'cdcs', fullName: "Cán bộ Hội Chủ rừng phát triển bền vững thành phố Huế", unit: "Hội Chủ rừng phát triển bền vững thành phố Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_029", password: '123456', role: 'cdcs', fullName: "Cán bộ Ngiệp đoàn Xe thồ Bệnh viện TW Huế", unit: "Ngiệp đoàn Xe thồ Bệnh viện TW Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_030", password: '123456', role: 'cdcs', fullName: "Cán bộ Ngiệp đoàn Xích lô Xe thồ Ga Huế", unit: "Ngiệp đoàn Xích lô Xe thồ Ga Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_031", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn Xếp dỡ Ga Huế", unit: "Nghiệp đoàn Xếp dỡ Ga Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_032", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn xích lô du lịch Bến Tòa khâm", unit: "Nghiệp đoàn xích lô du lịch Bến Tòa khâm", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_033", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn ngành tóc quận Thuận Hóa", unit: "Nghiệp đoàn ngành tóc quận Thuận Hóa", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_034", password: '123456', role: 'cdcs', fullName: "Cán bộ HTX Vận tải Ô tô Huế", unit: "HTX Vận tải Ô tô Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_035", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Môi trường và Công trình Đô thị Huế", unit: "Công ty Cổ phần Môi trường và Công trình Đô thị Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_036", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Cấp nước Huế", unit: "Công ty CP Cấp nước Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_037", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Hùng Vương Huế", unit: "Công ty TNHH Hùng Vương Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_038", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Saigon Morin Huế", unit: "Công ty TNHH Saigon Morin Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_039", password: '123456', role: 'cdcs', fullName: "Cán bộ Công Ty TNHH Sen trắng Huế", unit: "Công Ty TNHH Sen trắng Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_040", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Khách sạn Thanh Lịch", unit: "Công ty TNHH MTV Khách sạn Thanh Lịch", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_041", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Du lịch Bến Thành Phú Xuân", unit: "Công ty TNHH Du lịch Bến Thành Phú Xuân", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_042", password: '123456', role: 'cdcs', fullName: "Cán bộ Chi nhánh Công ty TNHH Du lịch Thành Thành Công Lâm Đồng - TTC IMPERRIA HOTEL", unit: "Chi nhánh Công ty TNHH Du lịch Thành Thành Công Lâm Đồng - TTC IMPERRIA HOTEL", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_043", password: '123456', role: 'cdcs', fullName: "Cán bộ Chi nhánh Công ty TNHH Cao Phong tại Thừa Thiên Huế", unit: "Chi nhánh Công ty TNHH Cao Phong tại Thừa Thiên Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_044", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH CUBICASA Việt Nam - Chi nhánh Thừa Thiên Huế", unit: "Công ty TNHH CUBICASA Việt Nam - Chi nhánh Thừa Thiên Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_045", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Thương mại Dịch vụ LC", unit: "Công ty TNHH MTV Thương mại Dịch vụ LC", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_046", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Khách sạn Mondial Huế", unit: "Công ty TNHH Khách sạn Mondial Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_047", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Rạp chiếu phim – Thể thao & Giải trí Ngôi sao Huế", unit: "Công ty TNHH Rạp chiếu phim – Thể thao & Giải trí Ngôi sao Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_048", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Đầu tư Du lịch Đống Đa", unit: "Công ty TNHH Đầu tư Du lịch Đống Đa", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_049", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Hitec", unit: "Công ty TNHH Hitec", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_050", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Niềm tin 17.4", unit: "Công ty TNHH MTV Niềm tin 17.4", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_051", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Dịch vụ Đầu tư và Phát triển T&T", unit: "Công ty TNHH MTV Dịch vụ Đầu tư và Phát triển T&T", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_052", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Huế Thành", unit: "Công ty TNHH MTV Huế Thành", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_053", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Quảng cáo và Hội chợ TM Thành Công", unit: "Công ty TNHH Quảng cáo và Hội chợ TM Thành Công", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_054", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Dịch vụ Bảo vệ Trường Sơn", unit: "Công ty TNHH MTV Dịch vụ Bảo vệ Trường Sơn", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_055", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Dịch vụ Thể thao 6M", unit: "Công ty TNHH Dịch vụ Thể thao 6M", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_056", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV SNAPTEC", unit: "Công ty TNHH MTV SNAPTEC", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_057", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Dược phẩm Thuận Thảo", unit: "Công ty TNHH Dược phẩm Thuận Thảo", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_058", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Minh Hòa", unit: "Công ty TNHH Minh Hòa", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_059", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Du lịch Hương Giang", unit: "Công ty Cổ phần Du lịch Hương Giang", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_060", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Du lịch Xanh - Huế VNECO", unit: "Công ty Cổ phần Du lịch Xanh - Huế VNECO", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_061", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Thương mại Dịch vụ Thuận Phú", unit: "Công ty Cổ phần Thương mại Dịch vụ Thuận Phú", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_062", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Khai Thác đá Thừa Thiên Huế", unit: "Công ty CP Khai Thác đá Thừa Thiên Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_063", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Đầu tư Du lịch Huế", unit: "Công ty Cổ phần Đầu tư Du lịch Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_064", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Bệnh viện Đa khoa Hoàng Viết Thắng", unit: "Công ty CP Bệnh viện Đa khoa Hoàng Viết Thắng", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_065", password: '123456', role: 'cdcs', fullName: "Cán bộ Chi nhánh Công ty Cổ phần Trực tuyến GOSU tại Thành phố Huế", unit: "Chi nhánh Công ty Cổ phần Trực tuyến GOSU tại Thành phố Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_066", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Đầu tư Kinh doanh nhà Thành Đạt", unit: "Công ty Cổ phần Đầu tư Kinh doanh nhà Thành Đạt", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_067", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Đường thủy Nội địa Huế", unit: "Công ty CP Đường thủy Nội địa Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_068", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Thương mại Kim San", unit: "Công ty Cổ phần Thương mại Kim San", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_069", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Tư vấn thiết kế giao thông Thừa Thiên Huế", unit: "Công ty CP Tư vấn thiết kế giao thông Thừa Thiên Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_070", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Tư vấn Xây dựng Thừa Thiên Huế", unit: "Công ty CP Tư vấn Xây dựng Thừa Thiên Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_071", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Du lịch DMZ", unit: "Công ty Cổ phần Du lịch DMZ", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_072", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Bảo Việt Thừa Thiên Huế", unit: "Công ty Bảo Việt Thừa Thiên Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_073", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Hồng Đức", unit: "Công ty Cổ phần Hồng Đức", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_074", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Đầu tư và Phát triển Giáo dục Quốc tế UCI", unit: "Công ty Cổ phần Đầu tư và Phát triển Giáo dục Quốc tế UCI", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_075", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Bảo Minh", unit: "Công ty Cổ phần Bảo Minh", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_076", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Thanh Tân", unit: "Công ty Cổ phần Thanh Tân", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_077", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Brycen Việt Nam", unit: "Công ty TNHH MTV Brycen Việt Nam", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_078", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Khách sạn Kinh Thành", unit: "Công ty TNHH Khách sạn Kinh Thành", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_079", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Espace Business Huế", unit: "Công ty Cổ phần Espace Business Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_080", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH hai thành viên DMI Huế", unit: "Công ty TNHH hai thành viên DMI Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_081", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần May Xuất Khẩu", unit: "Công ty Cổ phần May Xuất Khẩu", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_082", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Bảo hiểm Toàn cầu Thừa Thiên Huế", unit: "Công ty Bảo hiểm Toàn cầu Thừa Thiên Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_083", password: '123456', role: 'cdcs', fullName: "Cán bộ DNTN Đúc đồng Nguyễn Phùng Sơn", unit: "DNTN Đúc đồng Nguyễn Phùng Sơn", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_084", password: '123456', role: 'cdcs', fullName: "Cán bộ Nhà Thiếu Nhi Huế", unit: "Nhà Thiếu Nhi Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_085", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường MN Thiên Hựu", unit: "Trường MN Thiên Hựu", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_086", password: '123456', role: 'cdcs', fullName: "Cán bộ HTX Cao cấp Đúc Thắng Lợi", unit: "HTX Cao cấp Đúc Thắng Lợi", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_087", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Medic", unit: "Công ty TNHH Medic", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_088", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Nông sản hữu cơ Quế Lâm", unit: "Công ty TNHH MTV Nông sản hữu cơ Quế Lâm", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_089", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Một thành viên Magrabbit Huế", unit: "Công ty TNHH Một thành viên Magrabbit Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_090", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Đại lý Bảo hiểm nhân thọ Thiên Hưng", unit: "Công ty TNHH MTV Đại lý Bảo hiểm nhân thọ Thiên Hưng", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_091", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH CN Tin học Phi Long", unit: "Công ty TNHH CN Tin học Phi Long", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_092", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Viễn Thông BMVK", unit: "Công ty TNHH Viễn Thông BMVK", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_093", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thiết bị Y tế Tâm Đức", unit: "Công ty TNHH Thiết bị Y tế Tâm Đức", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_094", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Quảng cáo và Thiết kế Mỹ Thuật", unit: "Công ty TNHH Quảng cáo và Thiết kế Mỹ Thuật", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_095", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Sản xuất Thương mại và Dịch vụ Phúc Đại Thành", unit: "Công ty TNHH Sản xuất Thương mại và Dịch vụ Phúc Đại Thành", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_096", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thiết bị Y tế Hoàng Quân", unit: "Công ty TNHH Thiết bị Y tế Hoàng Quân", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_097", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Hoài Nam", unit: "Công ty Cổ phần Hoài Nam", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_098", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty BH Bảo long Khu vực Trung Bộ", unit: "Công ty BH Bảo long Khu vực Trung Bộ", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_099", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Đầu tư Dệt may Thái Bình", unit: "Công ty Cổ phần Đầu tư Dệt may Thái Bình", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_100", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Xây dựng Công trình Huyền Mai Thảo", unit: "Công ty CP Xây dựng Công trình Huyền Mai Thảo", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_101", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Kiến Trúc BHA", unit: "Công ty CP Kiến Trúc BHA", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_102", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Dịch vụ Việc làm thành phố Huế", unit: "Trung tâm Dịch vụ Việc làm thành phố Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_103", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Quốc tế Lucks (Việt Nam)", unit: "Công ty TNHH Quốc tế Lucks (Việt Nam)", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_104", password: '123456', role: 'cdcs', fullName: "Cán bộ Văn phòng Đăng ký Đất đai", unit: "Văn phòng Đăng ký Đất đai", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_105", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH TM DP-TBYT Sava Global", unit: "Công ty TNHH TM DP-TBYT Sava Global", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_106", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Đông Dương Huế", unit: "Công ty TNHH MTV Đông Dương Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_107", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV TM – DV & DL T&P Group", unit: "Công ty TNHH MTV TM – DV & DL T&P Group", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_108", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Huy Hoàng F&B", unit: "Công ty TNHH Huy Hoàng F&B", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_109", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Xã Hội Ngày Mai - Huế", unit: "Công ty TNHH Xã Hội Ngày Mai - Huế", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_110", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Hồng Phú", unit: "Công ty TNHH Hồng Phú", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_111", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Phát Triển Sản Phẩm Văn Hóa Cung Đình Triều Nguyễn - Việt Nam", unit: "Công ty TNHH Phát Triển Sản Phẩm Văn Hóa Cung Đình Triều Nguyễn - Việt Nam", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_112", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Thủy Điện Hương Điền", unit: "Công ty Cổ phần Thủy Điện Hương Điền", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_113", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Tenomad", unit: "Công ty TNHH Tenomad", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_114", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Lộc Thịnh", unit: "Công ty TNHH Lộc Thịnh", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_115", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Huy Nguyên Akina", unit: "Công ty Cổ phần Huy Nguyên Akina", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_116", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần EGGCOP", unit: "Công ty Cổ phần EGGCOP", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_117", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Anh Đào", unit: "Công ty TNHH Anh Đào", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_118", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Phát triển Phần mềm Hoa sen", unit: "Công ty TNHH Phát triển Phần mềm Hoa sen", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TH_119", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Maries", unit: "Công ty TNHH Maries", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "AC_120", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Công viên Cây xanh thành phố Huế", unit: "Trung tâm Công viên Cây xanh thành phố Huế", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_121", password: '123456', role: 'cdcs', fullName: "Cán bộ Bảo hiểm xã hội thành phố Huế", unit: "Bảo hiểm xã hội thành phố Huế", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_122", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban QLDA Đầu tư Xây dựng Khu vực 1", unit: "Ban QLDA Đầu tư Xây dựng Khu vực 1", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_123", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường Trung cấp Văn hóa Nghệ thuật Huế", unit: "Trường Trung cấp Văn hóa Nghệ thuật Huế", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_124", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn Xích lô Xe thồ Bến xe phía Nam", unit: "Nghiệp đoàn Xích lô Xe thồ Bến xe phía Nam", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_125", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Đào tạo và Phát triển nguồn Nhân lực Âu Lạc", unit: "Công ty TNHH Đào tạo và Phát triển nguồn Nhân lực Âu Lạc", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_126", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Sản xuất và Thương mại Phúc Hưng", unit: "Công ty TNHH Sản xuất và Thương mại Phúc Hưng", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_127", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Giã Trân Huế", unit: "Công ty TNHH Giã Trân Huế", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_128", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Hiệp Thành", unit: "Công ty TNHH Hiệp Thành", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_129", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Phước Loan", unit: "Công ty TNHH Phước Loan", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_130", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Vệ sinh Công nghiệp Phú Xuân", unit: "Công ty TNHH Vệ sinh Công nghiệp Phú Xuân", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_131", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV MGI Solutions", unit: "Công ty TNHH MTV MGI Solutions", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_132", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH SX-TM-DV Khánh Nguyên", unit: "Công ty TNHH SX-TM-DV Khánh Nguyên", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_133", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Huy Tuấn", unit: "Công ty TNHH Huy Tuấn", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_134", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Dược phẩm Thiên Thanh", unit: "Công ty TNHH Dược phẩm Thiên Thanh", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_135", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Sản xuất Tinh dầu Kim Vui", unit: "Công ty TNHH MTV Sản xuất Tinh dầu Kim Vui", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_136", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Dược phẩm Huy Linh", unit: "Công ty TNHH Dược phẩm Huy Linh", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_137", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Dược phẩm Phúc Tuệ Nhi", unit: "Công ty TNHH Dược phẩm Phúc Tuệ Nhi", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_138", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Xuất nhập khẩu & Đầu tư TT-Huế", unit: "Công ty CP Xuất nhập khẩu & Đầu tư TT-Huế", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_139", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Long Thọ", unit: "Công ty CP Long Thọ", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_140", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Liên Minh", unit: "Công ty CP Liên Minh", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_141", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Đường bộ I Thừa Thiên Huế", unit: "Công ty CP Đường bộ I Thừa Thiên Huế", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_142", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Toyota Huế", unit: "Công ty Cổ phần Toyota Huế", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_143", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần ô tô Phú Xuân", unit: "Công ty Cổ phần ô tô Phú Xuân", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_144", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Phước Bình", unit: "Công ty Cổ phần Phước Bình", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_145", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Đầu tư Xây dựng SDC", unit: "Công ty Cổ phần Đầu tư Xây dựng SDC", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_146", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Bến Xe Huế", unit: "Công ty CP Bến Xe Huế", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_147", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP TM&DV Minh Long", unit: "Công ty CP TM&DV Minh Long", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_148", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Kỹ nghệ và Thực phẩm Á Châu", unit: "Công ty Cổ phần Kỹ nghệ và Thực phẩm Á Châu", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_149", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần IMG Huế", unit: "Công ty Cổ phần IMG Huế", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_150", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Cơ khí Phú Xuân", unit: "Công ty Cổ phần Cơ khí Phú Xuân", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_151", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Kinh doanh Lâm nghiệp", unit: "Công ty CP Kinh doanh Lâm nghiệp", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_152", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP xe khách Thừa Thiên Huế", unit: "Công ty CP xe khách Thừa Thiên Huế", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_153", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường MN Thảo Nguyên Xanh", unit: "Trường MN Thảo Nguyên Xanh", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_154", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Nguyễn Danh", unit: "Công ty TNHH Nguyễn Danh", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_155", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thành Ngân", unit: "Công ty TNHH Thành Ngân", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_156", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Đầu tư An Dương", unit: "Công ty CP Đầu tư An Dương", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_157", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Anh Quân", unit: "Công ty TNHH Anh Quân", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_158", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Lâm Thủy Mộc Center", unit: "Công ty TNHH Lâm Thủy Mộc Center", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_159", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Restour", unit: "Công ty TNHH MTV Restour", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_160", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH RFY Creative", unit: "Công ty TNHH RFY Creative", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_161", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Taxi TC Huế", unit: "Công ty TNHH Taxi TC Huế", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_162", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Phú Hoàn Mỹ - Nha khoa Avie", unit: "Công ty TNHH Phú Hoàn Mỹ - Nha khoa Avie", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_163", password: '123456', role: 'cdcs', fullName: "Cán bộ Khách sạn Anhill Chi nhánh Công ty Cổ phần Innhue", unit: "Khách sạn Anhill Chi nhánh Công ty Cổ phần Innhue", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_164", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH phòng cháy và xây dựng Bắc Trung Nam", unit: "Công ty TNHH phòng cháy và xây dựng Bắc Trung Nam", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_165", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Dịch vụ Thương mại Mộc Trà", unit: "Công ty TNHH MTV Dịch vụ Thương mại Mộc Trà", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_166", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Đầu tư và Thu hoạch AK5", unit: "Công ty TNHH Đầu tư và Thu hoạch AK5", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_167", password: '123456', role: 'cdcs', fullName: "Cán bộ Chi nhánh Công ty TNHH Dịch vụ Bảo vệ Trí Dũng tại Huế", unit: "Chi nhánh Công ty TNHH Dịch vụ Bảo vệ Trí Dũng tại Huế", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_168", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV SofttechVN", unit: "Công ty TNHH MTV SofttechVN", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "AC_169", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Dịch vụ T tế 24/7 Tâm Đức", unit: "Công ty Cổ phần Dịch vụ T tế 24/7 Tâm Đức", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "PX_170", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban Quản lý Chợ Đông Ba", unit: "Ban Quản lý Chợ Đông Ba", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_171", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban Quản lý Chợ Tây Lộc", unit: "Ban Quản lý Chợ Tây Lộc", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_172", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban Quản lý Chợ Xép", unit: "Ban Quản lý Chợ Xép", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_173", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm quản lý và khai thác hạ tầng thành phố Huế", unit: "Trung tâm quản lý và khai thác hạ tầng thành phố Huế", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_174", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Dịch vụ sự nghiệp công quận Phú Xuân", unit: "Trung tâm Dịch vụ sự nghiệp công quận Phú Xuân", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_175", password: '123456', role: 'cdcs', fullName: "Cán bộ Nhà hát Nghệ thuật Ca kịch Huế", unit: "Nhà hát Nghệ thuật Ca kịch Huế", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_176", password: '123456', role: 'cdcs', fullName: "Cán bộ Phòng Công chứng số 2 thành phố Huế", unit: "Phòng Công chứng số 2 thành phố Huế", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_177", password: '123456', role: 'cdcs', fullName: "Cán bộ Bệnh viện Y học cổ truyền", unit: "Bệnh viện Y học cổ truyền", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_178", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Bảo tồn Di tích Cố đô Huế", unit: "Trung tâm Bảo tồn Di tích Cố đô Huế", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_179", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Dạy nghề và Tạo việc làm cho Người khuyết tật", unit: "Trung tâm Dạy nghề và Tạo việc làm cho Người khuyết tật", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_180", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn Xích lô Du lịch Huế", unit: "Nghiệp đoàn Xích lô Du lịch Huế", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_181", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn Xích lô Xe thồ Đông Ba", unit: "Nghiệp đoàn Xích lô Xe thồ Đông Ba", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_182", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn Bốc xếp Bắc Sông Hương", unit: "Nghiệp đoàn Bốc xếp Bắc Sông Hương", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_183", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn Bốc xếp Chợ đầu mối Phú Hậu", unit: "Nghiệp đoàn Bốc xếp Chợ đầu mối Phú Hậu", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_184", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Khoáng sản Huế", unit: "Công ty CP Khoáng sản Huế", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_185", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Đầu tư và Phát triển Giáo dục Kindle", unit: "Công ty TNHH Đầu tư và Phát triển Giáo dục Kindle", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_186", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH DVDL và TVTK Ý Thảo", unit: "Công ty TNHH DVDL và TVTK Ý Thảo", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_187", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thiên Hương", unit: "Công ty TNHH Thiên Hương", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_188", password: '123456', role: 'cdcs', fullName: "Cán bộ Chi nhánh Công ty TNHH MTV SX TM DV Môi trường Á Châu Thừa Thiên Huế", unit: "Chi nhánh Công ty TNHH MTV SX TM DV Môi trường Á Châu Thừa Thiên Huế", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_189", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Tư vấn Đấu thầu Xây lắp KK", unit: "Công ty TNHH Tư vấn Đấu thầu Xây lắp KK", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_190", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Yes Huế", unit: "Công ty TNHH Yes Huế", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_191", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Mặt Trời Tháng Năm - CN Huế", unit: "Công ty TNHH Mặt Trời Tháng Năm - CN Huế", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_192", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Phát triển Thủy sản Huế", unit: "Công ty CP Phát triển Thủy sản Huế", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_193", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Đầu tư và Kinh doanh Tân Phú Hậu", unit: "Công ty CP Đầu tư và Kinh doanh Tân Phú Hậu", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_194", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Thương mại Huế", unit: "Công ty Cổ phần Thương mại Huế", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_195", password: '123456', role: 'cdcs', fullName: "Cán bộ Phòng khám ĐK Nguyễn Quang Hợp", unit: "Phòng khám ĐK Nguyễn Quang Hợp", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_196", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Doanh nghiệp xã hội Inetzero", unit: "Công ty TNHH Doanh nghiệp xã hội Inetzero", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_197", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Phòng khám Đa khoa Cựu Quân nhân", unit: "Công ty Cổ phần Phòng khám Đa khoa Cựu Quân nhân", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_198", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Phát Đạt", unit: "Công ty TNHH Phát Đạt", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_199", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Đầu tư và Phát triển Giáo dục Xanh", unit: "Công ty TNHH Đầu tư và Phát triển Giáo dục Xanh", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_200", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH HP 86", unit: "Công ty TNHH HP 86", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_201", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH TM DP TBYT Thanh Minh", unit: "Công ty TNHH TM DP TBYT Thanh Minh", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_202", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thương mại và DV Ngọc Yến", unit: "Công ty TNHH Thương mại và DV Ngọc Yến", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_203", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP đầu tư Hoàng Thành", unit: "Công ty CP đầu tư Hoàng Thành", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "PX_204", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Đầu tư TM Hoàng Phan", unit: "Công ty CP Đầu tư TM Hoàng Phan", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "VD_205", password: '123456', role: 'cdcs', fullName: "Cán bộ Vườn Quốc gia Bạch Mã", unit: "Vườn Quốc gia Bạch Mã", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_206", password: '123456', role: 'cdcs', fullName: "Cán bộ Bệnh viện Mắt Huế", unit: "Bệnh viện Mắt Huế", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_207", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường CĐ Du lịch Huế", unit: "Trường CĐ Du lịch Huế", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_208", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban quản lý dự án đầu tư và phát triển đô thị thành phố Huế", unit: "Ban quản lý dự án đầu tư và phát triển đô thị thành phố Huế", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_209", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Quan trắc Tài nguyên và Môi trường", unit: "Trung tâm Quan trắc Tài nguyên và Môi trường", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_210", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Giám sát điều hành Đô thị thông minh thành phố Huế", unit: "Trung tâm Giám sát điều hành Đô thị thông minh thành phố Huế", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_211", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Thanh thiếu nhi thành phố Huế", unit: "Trung tâm Thanh thiếu nhi thành phố Huế", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_212", password: '123456', role: 'cdcs', fullName: "Cán bộ BQL Chợ Cống", unit: "BQL Chợ Cống", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_213", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Giám định Chất lượng Xây dựng", unit: "Trung tâm Giám định Chất lượng Xây dựng", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_214", password: '123456', role: 'cdcs', fullName: "Cán bộ Nhà Văn hóa Lao động thành phố Huế", unit: "Nhà Văn hóa Lao động thành phố Huế", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_215", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường Vicoschool", unit: "Trường Vicoschool", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_216", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV MTEC", unit: "Công ty TNHH MTV MTEC", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_217", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thiên Phát Sakura", unit: "Công ty TNHH Thiên Phát Sakura", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_218", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần giáo dục Pingo", unit: "Công ty cổ phần giáo dục Pingo", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_219", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Tân Nhà Việt", unit: "Công ty TNHH Tân Nhà Việt", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_220", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Tư vấn xây dựng Trí Huy", unit: "Công ty TNHH Tư vấn xây dựng Trí Huy", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_221", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Thủy điện Thượng Lộ", unit: "Công ty TNHH MTV Thủy điện Thượng Lộ", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_222", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Giải pháp Công nghệ Techworld", unit: "Công ty TNHH Giải pháp Công nghệ Techworld", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_223", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Minh anh Design", unit: "Công ty TNHH Minh anh Design", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_224", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Kiến Trúc Phan", unit: "Công ty TNHH Kiến Trúc Phan", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_225", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Xây Lắp Thừa Thiên Huế", unit: "Công ty CP Xây Lắp Thừa Thiên Huế", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_226", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Quản lý đường bộ và Xây dựng công trình Thừa Thiên Huế", unit: "Công ty CP Quản lý đường bộ và Xây dựng công trình Thừa Thiên Huế", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_227", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Xây dựng Giao thông Thừa Thiên Huế", unit: "Công ty CP Xây dựng Giao thông Thừa Thiên Huế", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_228", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Thủy điện Trường Phú", unit: "Công ty CP Thủy điện Trường Phú", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_229", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Dược phẩm Lương Anh", unit: "Công ty Cổ phần Dược phẩm Lương Anh", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_230", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Tư vấn Đầu tư và Xây dựng Thừa Thiên Huế", unit: "Công ty CP Tư vấn Đầu tư và Xây dựng Thừa Thiên Huế", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_231", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Sách và Thiết bị Trường học Thừa Thiên Huế", unit: "Công ty CP Sách và Thiết bị Trường học Thừa Thiên Huế", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_232", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Bảo Việt Nhân thọ Thừa Thiên Huế", unit: "Công ty Bảo Việt Nhân thọ Thừa Thiên Huế", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_233", password: '123456', role: 'cdcs', fullName: "Cán bộ Bệnh viện Chấn thương chỉnh hình - Phẫu thuật tạo hình Huế", unit: "Bệnh viện Chấn thương chỉnh hình - Phẫu thuật tạo hình Huế", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_234", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn Nhóm trẻ độc lập Xuân Phú", unit: "Nghiệp đoàn Nhóm trẻ độc lập Xuân Phú", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_235", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Ariyana Vỹ Dạ", unit: "Công ty CP Ariyana Vỹ Dạ", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_236", password: '123456', role: 'cdcs', fullName: "Cán bộ Chi nhánh Công ty TNHH Tư vấn Đầu tư Xây dựng Bình Dương", unit: "Chi nhánh Công ty TNHH Tư vấn Đầu tư Xây dựng Bình Dương", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_237", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Tuấn Long JP", unit: "Công ty TNHH Tuấn Long JP", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_238", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Phòng khám Đa khoa An Thịnh", unit: "Công ty TNHH Phòng khám Đa khoa An Thịnh", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_239", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Dịch vụ và Tổ chức sự kiện Hải Đăng", unit: "Công ty Cổ phần Dịch vụ và Tổ chức sự kiện Hải Đăng", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_240", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Đặc sản Kinh Đô", unit: "Công ty Cổ phần Đặc sản Kinh Đô", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_241", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Công nghệ Visafe", unit: "Công ty TNHH MTV Công nghệ Visafe", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_242", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Bất động sản Minh Điền Vital", unit: "Công ty Cổ phần Bất động sản Minh Điền Vital", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "VD_243", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thương Mại và Xuất nhập khẩu Wipi Corp", unit: "Công ty TNHH Thương Mại và Xuất nhập khẩu Wipi Corp", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "HT_244", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Y tế Hương Trà", unit: "Trung tâm Y tế Hương Trà", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_245", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban Quản lý Rừng phòng hộ Bắc Sông Hương", unit: "Ban Quản lý Rừng phòng hộ Bắc Sông Hương", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_246", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban quản lý Khu Dự trữ thiên nhiên Phong Điền", unit: "Ban quản lý Khu Dự trữ thiên nhiên Phong Điền", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_247", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban Quản lý Dự án Đầu tư xây dựng khu vực 2", unit: "Ban Quản lý Dự án Đầu tư xây dựng khu vực 2", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_248", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Hương Trà ( giải thể)", unit: "Hợp tác xã Hương Trà ( giải thể)", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_249", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Nông nghiệp Hương Vân ( Giải thể)", unit: "Hợp tác xã Nông nghiệp Hương Vân ( Giải thể)", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_250", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thiết bị âm thanh Huế - Việt Nam", unit: "Công ty TNHH Thiết bị âm thanh Huế - Việt Nam", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_251", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Coxano Trường Sơn", unit: "Công ty TNHH Coxano Trường Sơn", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_252", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Quang Quân", unit: "Công ty TNHH MTV Quang Quân", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_253", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Quế Lâm Miền Trung", unit: "Công ty TNHH MTV Quế Lâm Miền Trung", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_254", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Gạch Hoa Mặt Trời", unit: "Công ty TNHH Gạch Hoa Mặt Trời", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_255", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Phước Hiệp Thành", unit: "Công ty CP Phước Hiệp Thành", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_256", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP TM & SX Nhang Thái Hưng", unit: "Công ty CP TM & SX Nhang Thái Hưng", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_257", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Vận tải Hùng Đạt", unit: "Công ty Cổ phần Vận tải Hùng Đạt", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_258", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP May Nhật Hà", unit: "Công ty CP May Nhật Hà", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_259", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Đầu tư Thương mại Phát triển Trường Sơn", unit: "Công ty CP Đầu tư Thương mại Phát triển Trường Sơn", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_260", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Phương Minh", unit: "Công ty CP Phương Minh", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_261", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Bê Tông TM&DV Thừa Thiên Huế", unit: "Công ty CP Bê Tông TM&DV Thừa Thiên Huế", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_262", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Vật liệu Xây dựng Tâm An TP Huế", unit: "Công ty CP Vật liệu Xây dựng Tâm An TP Huế", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_263", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Jointwell Việt Nam", unit: "Công ty TNHH Jointwell Việt Nam", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_264", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Scavi Huế 4", unit: "Công ty TNHH Scavi Huế 4", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_265", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty HH Xi măng Luks VN", unit: "Công ty HH Xi măng Luks VN", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_266", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Sinh Dược phẩm Hera", unit: "Công ty TNHH Sinh Dược phẩm Hera", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_267", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Gold Tree Food Việt Nam", unit: "Công ty TNHH Gold Tree Food Việt Nam", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_268", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Luks Trường Sơn", unit: "Công ty TNHH Luks Trường Sơn", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_269", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH may mặc Huajing (Việt Nam)", unit: "Công ty TNHH may mặc Huajing (Việt Nam)", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_270", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Espace Business Huế - Siêu Thị go! Hương Trà", unit: "Công ty Cổ phần Espace Business Huế - Siêu Thị go! Hương Trà", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_271", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty HTC - Đông Dương", unit: "Công ty HTC - Đông Dương", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_272", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Twin Stars Socks (Việt Nam)", unit: "Công ty TNHH Twin Stars Socks (Việt Nam)", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_273", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thương mại Dịch vụ và Du lịch Khang Hân", unit: "Công ty TNHH Thương mại Dịch vụ và Du lịch Khang Hân", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_274", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH An Phú Thịnh PCV", unit: "Công ty TNHH An Phú Thịnh PCV", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "HT_275", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Sản xuất và Thương mại Sơn Tùng PVC", unit: "Công ty TNHH Sản xuất và Thương mại Sơn Tùng PVC", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "T1_276", password: '123456', role: 'cdcs', fullName: "Cán bộ Bệnh viện Da liễu", unit: "Bệnh viện Da liễu", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_277", password: '123456', role: 'cdcs', fullName: "Cán bộ Bệnh viện Phổi", unit: "Bệnh viện Phổi", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_278", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Khoa học, Công nghệ và Đổi mới sáng tạo - Sở Khoa học và Công nghệ thành phố Huế", unit: "Trung tâm Khoa học, Công nghệ và Đổi mới sáng tạo - Sở Khoa học và Công nghệ thành phố Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_279", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Dịch vụ Đấu giá Tài sản thành phố Huế", unit: "Trung tâm Dịch vụ Đấu giá Tài sản thành phố Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_280", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn Xe thồ Bến xe phía Bắc", unit: "Nghiệp đoàn Xe thồ Bến xe phía Bắc", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_281", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Vận tải Du lịch Huế", unit: "Hợp tác xã Vận tải Du lịch Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_282", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Thương mại Dược phẩm Mạnh Tý - Việt Mỹ", unit: "Công ty CP Thương mại Dược phẩm Mạnh Tý - Việt Mỹ", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_283", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Huetronis", unit: "Công ty CP Huetronis", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_284", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Quốc tế Hoàn Thiện Chi nhánh Huế", unit: "Công ty CP Quốc tế Hoàn Thiện Chi nhánh Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_285", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Vật tư Nông nghiệp Thừa Thiên Huế", unit: "Công ty CP Vật tư Nông nghiệp Thừa Thiên Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_286", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần Hello QT Việt Nam", unit: "Công ty cổ phần Hello QT Việt Nam", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_287", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Xây dựng Thủy Lợi", unit: "Công ty CP Xây dựng Thủy Lợi", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_288", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thiên Tân", unit: "Công ty TNHH Thiên Tân", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_289", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Khai thác thủy lợi thành phố Huế", unit: "Công ty TNHH MTV Khai thác thủy lợi thành phố Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_290", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Sản xuất Thương mại Trương Gia Phát", unit: "Công ty TNHH MTV Sản xuất Thương mại Trương Gia Phát", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_291", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH XNK Việt Nhật", unit: "Công ty TNHH XNK Việt Nhật", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_292", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần INKAVA", unit: "Công ty Cổ phần INKAVA", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_293", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Sản xuất Thương mại và Dịch vụ Duy Trí", unit: "Công ty TNHH Sản xuất Thương mại và Dịch vụ Duy Trí", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_294", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Phòng khám Đa khoa Âu Lạc - Thanh Sơn", unit: "Công ty TNHH MTV Phòng khám Đa khoa Âu Lạc - Thanh Sơn", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_295", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Texway (Việt Nam)", unit: "Công ty TNHH Texway (Việt Nam)", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_296", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH NH Fashion Huế", unit: "Công ty TNHH NH Fashion Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_297", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Phòng Khám Đa Khoa Và Dịch Vụ Y Tế An Phước", unit: "Công ty TNHH Phòng Khám Đa Khoa Và Dịch Vụ Y Tế An Phước", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_298", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH xây dựng Thiên An Hải", unit: "Công ty TNHH xây dựng Thiên An Hải", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_299", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thương mại Đại Nam", unit: "Công ty TNHH Thương mại Đại Nam", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_300", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Vạn Thành", unit: "Công ty TNHH Vạn Thành", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_301", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Y tế Phú Xuân", unit: "Trung tâm Y tế Phú Xuân", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_302", password: '123456', role: 'cdcs', fullName: "Cán bộ Bệnh viện Tâm thần Huế", unit: "Bệnh viện Tâm thần Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_303", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban Quản lý Dự án đầu tư xây dựng công trình Nông nghiệp và PTNT thành phố Huế", unit: "Ban Quản lý Dự án đầu tư xây dựng công trình Nông nghiệp và PTNT thành phố Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_304", password: '123456', role: 'cdcs', fullName: "Cán bộ Quỹ Bảo vệ và Phát triển rừng thành phố Huế", unit: "Quỹ Bảo vệ và Phát triển rừng thành phố Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_305", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban Quản lý Chợ Kim Long", unit: "Ban Quản lý Chợ Kim Long", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_306", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn chụp ảnh và quay phim thành phố Huế", unit: "Nghiệp đoàn chụp ảnh và quay phim thành phố Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_307", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn trang Điểm thành phố Huế", unit: "Nghiệp đoàn trang Điểm thành phố Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_308", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Xuân Long", unit: "Hợp tác xã Xuân Long", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_309", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Việt Nhật", unit: "Công ty TNHH Việt Nhật", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_310", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Coxano Hương Thọ", unit: "Công ty TNHH Coxano Hương Thọ", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_311", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Hòa Nga", unit: "Công ty TNHH Hòa Nga", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_312", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Vật liệu Xây dựng Kim Trà", unit: "Công ty TNHH Vật liệu Xây dựng Kim Trà", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_313", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH TMDV Hoa Nghiêm", unit: "Công ty TNHH TMDV Hoa Nghiêm", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_314", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Du lịch Huế", unit: "Công ty CP Du lịch Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_315", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Giống cây trồng và vật nuôi Thừa Thiên Huế", unit: "Công ty CP Giống cây trồng và vật nuôi Thừa Thiên Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_316", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường MN Anh Đào", unit: "Trường MN Anh Đào", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_317", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường MN Sơn Ca", unit: "Trường MN Sơn Ca", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_318", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Về Nguồn", unit: "Công ty TNHH Về Nguồn", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_319", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Dệt May Flash", unit: "Công ty TNHH Dệt May Flash", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_320", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Giao hàng nhanh Spider", unit: "Công ty Cổ phần Giao hàng nhanh Spider", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_321", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Phương Ty", unit: "Công ty TNHH Phương Ty", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_322", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Dịch vụ và Đầu tư Xây dựng Minh Kiến", unit: "Công ty TNHH Dịch vụ và Đầu tư Xây dựng Minh Kiến", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_323", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH TM DV Huế Cổ", unit: "Công ty TNHH TM DV Huế Cổ", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_324", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thiết kế và Quản lý xây dựng Chân Trời Mới", unit: "Công ty TNHH Thiết kế và Quản lý xây dựng Chân Trời Mới", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_325", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Du lịch Thương mại Á Đông", unit: "Công ty TNHH Du lịch Thương mại Á Đông", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_326", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Thực phẩm Huế", unit: "Công ty TNHH MTV Thực phẩm Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_327", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thương mại và Dịch vụ Hà Phạm", unit: "Công ty TNHH Thương mại và Dịch vụ Hà Phạm", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_328", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thương mại Du lịch Đông Kinh", unit: "Công ty TNHH Thương mại Du lịch Đông Kinh", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_329", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Du lịch và Nghỉ dưỡng Sinh Thái Huế", unit: "Công ty TNHH Du lịch và Nghỉ dưỡng Sinh Thái Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_330", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH NN MTV Lâm nghiệp Nam Hòa", unit: "Công ty TNHH NN MTV Lâm nghiệp Nam Hòa", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_331", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH NN MTV Lâm nghiệp Tiền Phong", unit: "Công ty TNHH NN MTV Lâm nghiệp Tiền Phong", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_332", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Nhật Tiến Huế", unit: "Công ty Cổ phần Nhật Tiến Huế", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_333", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHHH MTV Truyền thông và Dịch vụ Du lịch Con Voi", unit: "Công ty TNHHH MTV Truyền thông và Dịch vụ Du lịch Con Voi", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_334", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV May Xuất khẩu Huy hoàng", unit: "Công ty TNHH MTV May Xuất khẩu Huy hoàng", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_335", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP sản xuất giấy và bao bì Carton Cẩm Giang", unit: "Công ty CP sản xuất giấy và bao bì Carton Cẩm Giang", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_336", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Vườn Xưa", unit: "Công ty Cổ phần Vườn Xưa", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_337", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Kỳ Nam Anh", unit: "Công ty TNHH MTV Kỳ Nam Anh", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_338", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thương mại và Phân phối Vĩnh Thịnh", unit: "Công ty TNHH Thương mại và Phân phối Vĩnh Thịnh", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_339", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH TM Quang Thiện", unit: "Công ty TNHH TM Quang Thiện", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T1_340", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Quỹ tín dụng Quảng Thành", unit: "Hợp tác xã Quỹ tín dụng Quảng Thành", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "T2_341", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Đầu Tư Dự Án Đại Phú Lộc", unit: "Công ty TNHH Đầu Tư Dự Án Đại Phú Lộc", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_342", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Viên nén năng lượng Thừa Thiên Huế", unit: "Công ty CP Viên nén năng lượng Thừa Thiên Huế", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_343", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP sản xuất Bê tông Thành Công", unit: "Công ty CP sản xuất Bê tông Thành Công", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_344", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Gas Miền trung chi nhánh Huế", unit: "Công ty CP Gas Miền trung chi nhánh Huế", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_345", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn cơ sở gia công hàng may công nghiệp", unit: "Nghiệp đoàn cơ sở gia công hàng may công nghiệp", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_346", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP kinh doanh Xây dựng Thịnh phát", unit: "Công ty CP kinh doanh Xây dựng Thịnh phát", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_347", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Một thành viên Xổ số kiến thiết Huế", unit: "Công ty TNHH Một thành viên Xổ số kiến thiết Huế", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_348", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Trường Phú", unit: "Công ty CP Trường Phú", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_349", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Thủy Thanh", unit: "Hợp tác xã Thủy Thanh", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_350", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Vân Thê", unit: "Hợp tác xã Vân Thê", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_351", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Vật liệu Xây dựng BGI", unit: "Công ty Cổ phần Vật liệu Xây dựng BGI", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_352", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Công nghệ Bất động sản ProHouzing Huế", unit: "Công ty CP Công nghệ Bất động sản ProHouzing Huế", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_353", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Đầu tư PGS Huế", unit: "Công ty CP Đầu tư PGS Huế", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_354", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Đầu tư và Thương mại PGS Huế", unit: "Công ty CP Đầu tư và Thương mại PGS Huế", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_355", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thương mại và Dịch vụ Hải Tiến", unit: "Công ty TNHH Thương mại và Dịch vụ Hải Tiến", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_356", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Huki Gourmet Food", unit: "Công ty TNHH Huki Gourmet Food", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_357", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Du lịch Hương Thủy", unit: "Công ty CP Du lịch Hương Thủy", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_358", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Y tế Hương Thủy", unit: "Trung tâm Y tế Hương Thủy", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_359", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Thủy Châu", unit: "Hợp tác xã Thủy Châu", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_360", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Thủy Lương", unit: "Hợp tác xã Thủy Lương", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_361", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Du lịch Mỹ An", unit: "Công ty Cổ phần Du lịch Mỹ An", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_362", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV may xuất khẩu Kiên Anh", unit: "Công ty TNHH MTV may xuất khẩu Kiên Anh", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_363", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH TM Thái Đông Anh", unit: "Công ty TNHH TM Thái Đông Anh", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_364", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm giáo dục NN Tâm An", unit: "Trung tâm giáo dục NN Tâm An", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_365", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường UK Academy Huế", unit: "Trường UK Academy Huế", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_366", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần đào tạo Hoàn Năng", unit: "Công ty Cổ phần đào tạo Hoàn Năng", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_367", password: '123456', role: 'cdcs', fullName: "Cán bộ Trường Mầm non New star", unit: "Trường Mầm non New star", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_368", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm giám định Y khoa - Pháp y", unit: "Trung tâm giám định Y khoa - Pháp y", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_369", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Hữu cơ Huế Việt", unit: "Công ty TNHH MTV Hữu cơ Huế Việt", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_370", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Sản xuất và Thương mại Ba Hưng", unit: "Công ty TNHH MTV Sản xuất và Thương mại Ba Hưng", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_371", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Thành An", unit: "Công ty Cổ phần Thành An", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_372", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Đầu tư Xây dựng Thương mại Mid", unit: "Công ty Cổ phần Đầu tư Xây dựng Thương mại Mid", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_373", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã TM Điện Năng Lộc Thủy", unit: "Hợp tác xã TM Điện Năng Lộc Thủy", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_374", password: '123456', role: 'cdcs', fullName: "Cán bộ Họp tác xã Dầu tràm Lộc Thuỷ", unit: "Họp tác xã Dầu tràm Lộc Thuỷ", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_375", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần Kim Long Motor Huế", unit: "Công ty cổ phần Kim Long Motor Huế", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_376", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Chế biến Lâm sản xuất khẩu PISICO Huế", unit: "Công ty CP Chế biến Lâm sản xuất khẩu PISICO Huế", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_377", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP One One Miền Trung", unit: "Công ty CP One One Miền Trung", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_378", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần Đầu tư Sài Gòn - Huế", unit: "Công ty cổ phần Đầu tư Sài Gòn - Huế", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_379", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH liên doanh nguyên liệu giấy Huế", unit: "Công ty TNHH liên doanh nguyên liệu giấy Huế", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_380", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Shayo AA", unit: "Công ty TNHH Shayo AA", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_381", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH chế xuất Billion Max Việt Nam", unit: "Công ty TNHH chế xuất Billion Max Việt Nam", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_382", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Laguna (Việt Nam)", unit: "Công ty TNHH Laguna (Việt Nam)", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_383", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH America Quartz Technology", unit: "Công ty TNHH America Quartz Technology", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_384", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Sunjin AT&C Vina", unit: "Công ty TNHH Sunjin AT&C Vina", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_385", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Nakamoto Packs Việt Nam", unit: "Công ty TNHH Nakamoto Packs Việt Nam", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_386", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Malpensa Plant Việt Nam", unit: "Công ty TNHH Malpensa Plant Việt Nam", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_387", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Jon72 Việt Nam", unit: "Công ty TNHH Jon72 Việt Nam", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_388", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH KL INC - Chi nhánh Phú Lộc", unit: "Công ty TNHH KL INC - Chi nhánh Phú Lộc", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_389", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Thương mại Vận chuyển và Du lịch Lăng Cô", unit: "Công ty Cổ phần Thương mại Vận chuyển và Du lịch Lăng Cô", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_390", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Bột nhựa màu Chromatic", unit: "Công ty TNHH Bột nhựa màu Chromatic", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T2_391", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Trùng Phương - Lăng Cô", unit: "Công ty Cổ phần Trùng Phương - Lăng Cô", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "T3_392", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Y tế Phong Điền", unit: "Trung tâm Y tế Phong Điền", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_393", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần chăn nuôi C.P.Việt Nam - chi nhánh NM tại Huế", unit: "Công ty Cổ phần chăn nuôi C.P.Việt Nam - chi nhánh NM tại Huế", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_394", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Scavi Huế", unit: "Công ty Scavi Huế", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_395", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH NN MTV Lâm nghiệp Phong Điền", unit: "Công ty TNHH NN MTV Lâm nghiệp Phong Điền", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_396", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH B'Lao Sport", unit: "Công ty TNHH B'Lao Sport", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_397", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần Xi măng Đồng Lâm", unit: "Công ty cổ phần Xi măng Đồng Lâm", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_398", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty gạch Tuynel Phong Thu", unit: "Công ty gạch Tuynel Phong Thu", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_399", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Cao Su Huy Anh Phong Điền", unit: "Công ty TNHH MTV Cao Su Huy Anh Phong Điền", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_400", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH C&N Vina Huế - Hàn Quốc", unit: "Công ty TNHH C&N Vina Huế - Hàn Quốc", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_401", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Đầu tư Dệt may Quốc tế Trường Thịnh", unit: "Công ty CP Đầu tư Dệt may Quốc tế Trường Thịnh", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_402", password: '123456', role: 'cdcs', fullName: "Cán bộ Bệnh viện Đa khoa Bình Điền", unit: "Bệnh viện Đa khoa Bình Điền", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_403", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Y tế Quảng Điền", unit: "Trung tâm Y tế Quảng Điền", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_404", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Quảng Thọ 2", unit: "Hợp tác xã Quảng Thọ 2", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_405", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Victortex Huế", unit: "Công ty TNHH MTV Victortex Huế", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_406", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH May Tam Giang", unit: "Công ty TNHH May Tam Giang", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_407", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Quảng Thọ 1", unit: "Hợp tác xã Quảng Thọ 1", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_408", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Tư vấn và Đào tạo Super Minds", unit: "Công ty TNHH Tư vấn và Đào tạo Super Minds", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_409", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Sản xuất kinh doanh dịch vụ nông nghiệp Phú Thuận", unit: "Hợp tác xã Sản xuất kinh doanh dịch vụ nông nghiệp Phú Thuận", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_410", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH SXTM Nội thất Hoàng Việt", unit: "Công ty TNHH SXTM Nội thất Hoàng Việt", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_411", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Premium Silica Huế", unit: "Công ty TNHH Premium Silica Huế", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_412", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH may mặc AMP Việt Nam - Phong Điền", unit: "Công ty TNHH may mặc AMP Việt Nam - Phong Điền", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_413", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Công nghệ Bảo hộ Kanglongda Việt Nam", unit: "Công ty TNHH Công nghệ Bảo hộ Kanglongda Việt Nam", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_414", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Thương mại và Đầu tư Glass Vico", unit: "Công ty TNHH MTV Thương mại và Đầu tư Glass Vico", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_415", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Vico Silica", unit: "Công ty TNHH MTV Vico Silica", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_416", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thủy sản công nghệ cao Việt Nam - CN 1 tại Huế", unit: "Công ty TNHH Thủy sản công nghệ cao Việt Nam - CN 1 tại Huế", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_417", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần Frit Hương Giang", unit: "Công ty cổ phần Frit Hương Giang", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_418", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần Frit Phú Xuân", unit: "Công ty cổ phần Frit Phú Xuân", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_419", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần Vicofrit", unit: "Công ty cổ phần Vicofrit", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_420", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP May XK Huy Long", unit: "Công ty CP May XK Huy Long", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_421", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Kính Đạt Phương", unit: "Công ty Cổ phần Kính Đạt Phương", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_422", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH HGC Stone", unit: "Công ty TNHH HGC Stone", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_423", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thiên An Phú", unit: "Công ty TNHH Thiên An Phú", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_424", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Y tế A Lưới", unit: "Trung tâm Y tế A Lưới", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_425", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban Quản lý Rừng phòng hộ A Lưới", unit: "Ban Quản lý Rừng phòng hộ A Lưới", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_426", password: '123456', role: 'cdcs', fullName: "Cán bộ BQL Khu Dự trữ thiên nhiên Sao La", unit: "BQL Khu Dự trữ thiên nhiên Sao La", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_427", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH xây dựng Xuân Hồng", unit: "Công ty TNHH xây dựng Xuân Hồng", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_428", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần Sản xuất và Vật liệu Xây dựng DQ", unit: "Công ty cổ phần Sản xuất và Vật liệu Xây dựng DQ", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_429", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH xây dựng Phồn Vinh", unit: "Công ty TNHH xây dựng Phồn Vinh", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_430", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH xây dựng Hoàng Sơn", unit: "Công ty TNHH xây dựng Hoàng Sơn", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_431", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Tuấn Vũ", unit: "Công ty TNHH Tuấn Vũ", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_432", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty khai thác và Chế biến khoáng sản Hucera", unit: "Công ty khai thác và Chế biến khoáng sản Hucera", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_433", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban Quản lý Chợ - Bến xe A Lưới", unit: "Ban Quản lý Chợ - Bến xe A Lưới", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T3_434", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Thanh Bình An", unit: "Công ty TNHH MTV Thanh Bình An", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "T4_435", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban Quản lý Rừng phòng hộ Nam Sông Hương", unit: "Ban Quản lý Rừng phòng hộ Nam Sông Hương", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_436", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban Quản lý Dự án Đầu tư và xây dựng khu vực 3", unit: "Ban Quản lý Dự án Đầu tư và xây dựng khu vực 3", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_437", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Phú Bài", unit: "Hợp tác xã Phú Bài", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_438", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Thủy Phù", unit: "Hợp tác xã Thủy Phù", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_439", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV NBB Việt Phát", unit: "Công ty TNHH MTV NBB Việt Phát", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_440", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Năng lượng Môi trường EB Huế", unit: "Công ty TNHH Năng lượng Môi trường EB Huế", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_441", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Sơn Hoàng Gia", unit: "Công ty TNHH Sơn Hoàng Gia", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_442", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Minh Đạt", unit: "Công ty TNHH MTV Minh Đạt", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_443", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Thương mại - Xây dựng & Dịch vụ Môi trường Thừa Thiên Huế", unit: "Công ty TNHH Thương mại - Xây dựng & Dịch vụ Môi trường Thừa Thiên Huế", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_444", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần may mặc xuất khẩu Impulse Fashion Tae Hee", unit: "Công ty cổ phần may mặc xuất khẩu Impulse Fashion Tae Hee", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_445", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần Sợi Phú Thạnh", unit: "Công ty cổ phần Sợi Phú Thạnh", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_446", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần Mikado - MT", unit: "Công ty cổ phần Mikado - MT", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_447", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần cơ khí ô tô Thống Nhất Thừa Thiên Huế", unit: "Công ty Cổ phần cơ khí ô tô Thống Nhất Thừa Thiên Huế", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_448", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần Tài Phát", unit: "Công ty cổ phần Tài Phát", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_449", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Hương Thủy", unit: "Công ty CP Hương Thủy", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_450", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Năng lượng Sinh học Huế", unit: "Công ty Cổ phần Năng lượng Sinh học Huế", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_451", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần Tiếp vận Phú Bài", unit: "Công ty cổ phần Tiếp vận Phú Bài", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_452", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty cổ phần Vinh Phát", unit: "Công ty cổ phần Vinh Phát", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_453", password: '123456', role: 'cdcs', fullName: "Cán bộ Chi Nhánh Công ty CP Sóng Việt tại Huế", unit: "Chi Nhánh Công ty CP Sóng Việt tại Huế", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_454", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CPTM và Dịch vụ Du lịch Thuận Hóa", unit: "Công ty CPTM và Dịch vụ Du lịch Thuận Hóa", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_455", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Hanesbrands Việt Nam Huế", unit: "Công ty TNHH Hanesbrands Việt Nam Huế", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_456", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Bia Carlsberg Việt Nam", unit: "Công ty TNHH Bia Carlsberg Việt Nam", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_457", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MSV", unit: "Công ty TNHH MSV", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_458", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Hanex Huế", unit: "Công ty TNHH MTV Hanex Huế", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_459", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH EON Industry Việt Nam", unit: "Công ty TNHH EON Industry Việt Nam", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_460", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH TM Carlsberg Việt Nam", unit: "Công ty TNHH TM Carlsberg Việt Nam", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_461", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Baosteel Can Making (Huế Việt Nam)", unit: "Công ty TNHH Baosteel Can Making (Huế Việt Nam)", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_462", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Khu công nghiệp Gilimex", unit: "Công ty Cổ phần Khu công nghiệp Gilimex", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_463", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH may mặc Haiyi", unit: "Công ty TNHH may mặc Haiyi", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_464", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Flint Việt Nam", unit: "Công ty TNHH MTV Flint Việt Nam", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_465", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Varidea Việt Nam", unit: "Công ty TNHH Varidea Việt Nam", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_466", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Sản xuất vật liệu xây dựng Lộc An Phát", unit: "Công ty TNHH Sản xuất vật liệu xây dựng Lộc An Phát", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_467", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Y tế Phú Vang", unit: "Trung tâm Y tế Phú Vang", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_468", password: '123456', role: 'cdcs', fullName: "Cán bộ Ban Quản lý chợ Phú Đa", unit: "Ban Quản lý chợ Phú Đa", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_469", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Hằng Trung", unit: "Công ty TNHH Hằng Trung", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_470", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Sơn Hà Huế", unit: "Công ty TNHH MTV Sơn Hà Huế", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_471", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Du lịch và Giải trí Thể thao Huế", unit: "Công ty Cổ phần Du lịch và Giải trí Thể thao Huế", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_472", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần công nghệ Frit Phú Sơn", unit: "Công ty Cổ phần công nghệ Frit Phú Sơn", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_473", password: '123456', role: 'cdcs', fullName: "Cán bộ Chi nhánh Công ty Cổ phần Đầu tư Vinh Thanh – SBH GESTVIET", unit: "Chi nhánh Công ty Cổ phần Đầu tư Vinh Thanh – SBH GESTVIET", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_474", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Dịch vụ Nông nghiệp", unit: "Trung tâm Dịch vụ Nông nghiệp", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_475", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn Nghề cá Phường Thuận An", unit: "Nghiệp đoàn Nghề cá Phường Thuận An", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_476", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn nghề cá xã Phú Thuận", unit: "Nghiệp đoàn nghề cá xã Phú Thuận", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_477", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn nghề cá xã Phú Hải", unit: "Nghiệp đoàn nghề cá xã Phú Hải", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_478", password: '123456', role: 'cdcs', fullName: "Cán bộ HTX Quỹ tín dụng nhân dân Thuận An", unit: "HTX Quỹ tín dụng nhân dân Thuận An", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_479", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Cảng Thuận An", unit: "Công ty CP Cảng Thuận An", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_480", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Chế biến thủy sản Amigo", unit: "Công ty CP Chế biến thủy sản Amigo", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_481", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Làng du lịch Villa Loiuse Huế", unit: "Công ty TNHH MTV Làng du lịch Villa Loiuse Huế", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_482", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Tàu Thuyền An Thuận", unit: "Công ty TNHH Tàu Thuyền An Thuận", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_483", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ Phần Hue One Food", unit: "Công ty Cổ Phần Hue One Food", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_484", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Vedana Resort", unit: "Công ty Cổ phần Vedana Resort", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_485", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Trúc Cư Xinh", unit: "Công ty TNHH MTV Trúc Cư Xinh", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_486", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Điện Lực Phú Lộc", unit: "Công ty CP Điện Lực Phú Lộc", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_487", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Thương Mại Phú Lộc", unit: "Công ty Cổ phần Thương Mại Phú Lộc", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_488", password: '123456', role: 'cdcs', fullName: "Cán bộ Nghiệp đoàn Nghề cá xã Lộc Trì", unit: "Nghiệp đoàn Nghề cá xã Lộc Trì", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_489", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Sản xuất Vật liệu Xây dựng Lộc An", unit: "Công ty Cổ phần Sản xuất Vật liệu Xây dựng Lộc An", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_490", password: '123456', role: 'cdcs', fullName: "Cán bộ Trung tâm Y tế Phú Lộc", unit: "Trung tâm Y tế Phú Lộc", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_491", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Viên Nén Renen", unit: "Công ty TNHH Viên Nén Renen", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_492", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty CP Kimsora - chi nhánh Huế", unit: "Công ty CP Kimsora - chi nhánh Huế", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_493", password: '123456', role: 'cdcs', fullName: "Cán bộ Hợp tác xã Điện Vinh Hưng", unit: "Hợp tác xã Điện Vinh Hưng", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_494", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Vitto", unit: "Công ty TNHH Vitto", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_495", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH MTV Hào Hưng Huế", unit: "Công ty TNHH MTV Hào Hưng Huế", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_496", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Đầu tư và Dịch vụ Yes Huế Eco", unit: "Công ty Cổ phần Đầu tư và Dịch vụ Yes Huế Eco", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_497", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Miera Huế", unit: "Công ty TNHH Miera Huế", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_498", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty TNHH Nước Giải khát Thúy Vân", unit: "Công ty TNHH Nước Giải khát Thúy Vân", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: "T4_499", password: '123456', role: 'cdcs', fullName: "Cán bộ Công ty Cổ phần Đầu tư Hà An Phú Lộc", unit: "Công ty Cổ phần Đầu tư Hà An Phú Lộc", group: "TỔ CÔNG TÁC SỐ 4" },
  { username: 'HUE_TP01', password: '123456', role: 'thanhpho', fullName: 'Cán bộ điều hành TP. Huế', unit: 'TP. Huế', group: 'LĐLĐ TP. HUẾ' }
];

const ALL_UNITS = ACCOUNTS.filter(a => a.role === 'cdcs').map(a => a.unit);

// Dữ liệu trống để tự cập nhật mới
const defaultData = {
  gift: [],
  trip: []
};

// ===== ĐỒNG BỘ MẬT KHẨU TÙY CHỈNH LÊN FIREBASE =====
const PASSWORDS_STORAGE_KEY = 'congdoan_tet_2027_passwords';
const customPasswordMap = {};

function loadLocalPasswords() {
  try {
    return JSON.parse(localStorage.getItem(PASSWORDS_STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveLocalPasswords(map) {
  localStorage.setItem(PASSWORDS_STORAGE_KEY, JSON.stringify(map));
}

function syncPasswordsToMap(rawObj) {
  Object.keys(customPasswordMap).forEach(k => delete customPasswordMap[k]);
  if (!rawObj || typeof rawObj !== 'object') return;
  Object.entries(rawObj).forEach(([rawKey, pw]) => {
    const cleanKey = String(rawKey || '').trim().toUpperCase();
    if (cleanKey && typeof pw === 'string' && pw.trim()) {
      customPasswordMap[cleanKey] = pw.trim();
    }
  });
}

// Khởi tạo cache mật khẩu
syncPasswordsToMap(loadLocalPasswords());

function subscribePasswords() {
  if (!rtdb) return;
  rtdb.ref('passwords').on('value', snap => {
    const val = snap.val() || {};
    syncPasswordsToMap(val);
    saveLocalPasswords(customPasswordMap);
  });
}

if (rtdb) {
  subscribePasswords();
}

function getEffectivePassword(account) {
  if (!account) return '';
  const key = String(account.username || '').trim().toUpperCase();
  return customPasswordMap[key] || account.password;
}

async function changeAccountPasswordFB(username, currentPassword, newPassword) {
  const u = String(username || '').trim().toUpperCase();
  const cur = String(currentPassword || '').trim();
  const next = String(newPassword || '').trim();

  const found = ACCOUNTS.find(acc => acc.username.toUpperCase() === u);
  if (!found) {
    return { ok: false, message: 'Không tìm thấy mã định danh đơn vị.' };
  }

  // Đảm bảo kiểm tra dữ liệu mới nhất trên Firebase nếu có kết nối
  if (rtdb) {
    try {
      const snap = await rtdb.ref(`passwords/${u}`).once('value');
      const remotePw = snap.val();
      if (typeof remotePw === 'string' && remotePw.trim()) {
        customPasswordMap[u] = remotePw.trim();
      }
    } catch (err) {
      console.warn('Không đọc được mật khẩu từ Firebase:', err);
    }
  }

  const activePass = getEffectivePassword(found);
  if (cur !== activePass) {
    return { ok: false, message: 'Mật khẩu hiện tại không đúng.' };
  }

  if (next.length < 6) {
    return { ok: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' };
  }

  if (rtdb) {
    await rtdb.ref(`passwords/${u}`).set(next);
  }
  customPasswordMap[u] = next;
  saveLocalPasswords(customPasswordMap);

  const sessionRaw = sessionStorage.getItem(SESSION_KEY);
  if (sessionRaw) {
    try {
      const sess = JSON.parse(sessionRaw);
      if (String(sess.username || '').toUpperCase() === u) {
        sess.password = next;
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      }
    } catch {}
  }

  return { ok: true, message: 'Đổi mật khẩu thành công và đã đồng bộ lên hệ thống.' };
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function authenticateUser(username, password) {
  const u = (username || '').trim().toUpperCase();
  const p = (password || '').trim();
  const found = ACCOUNTS.find(acc => acc.username.toUpperCase() === u);
  if (!found) return null;
  if (getEffectivePassword(found) !== p) return null;

  const userSession = { ...found, password: p };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
  return userSession;
}

function getRoleRedirectPage(role) {
  if (role === 'cdcs') return 'cdcs.html';
  if (role === 'parent') return 'parent.html';
  return 'thanhpho.html';
}

function requireAuth(expectedRole) {
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) {
    window.location.replace('index.html');
    return null;
  }
  try {
    const user = JSON.parse(raw);
    if (expectedRole && user.role !== expectedRole) {
      window.location.replace(getRoleRedirectPage(user.role));
      return null;
    }
    return user;
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.replace('index.html');
    return null;
  }
}

function logoutSystem() {
  sessionStorage.removeItem(SESSION_KEY);
  window.location.replace('index.html');
}

function loadLocalDB() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || JSON.parse(JSON.stringify(defaultData));
  } catch {
    return JSON.parse(JSON.stringify(defaultData));
  }
}

function saveLocalDB(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function snapshotToArray(val) {
  if (!val) return [];
  return Object.entries(val).map(([key, item]) => ({ ...item, id: key }));
}

const localListeners = [];
function notifyLocal() {
  const db = loadLocalDB();
  localListeners.forEach(fn => fn(db));
}

function subscribeDB(onUpdate) {
  if (rtdb) {
    const state = { gift: [], trip: [] };
    rtdb.ref('gift').on('value', snap => {
      state.gift = snapshotToArray(snap.val());
      onUpdate({ gift: state.gift, trip: state.trip });
    });
    rtdb.ref('trip').on('value', snap => {
      state.trip = snapshotToArray(snap.val());
      onUpdate({ gift: state.gift, trip: state.trip });
    });
  } else {
    localListeners.push(onUpdate);
    onUpdate(loadLocalDB());
  }
}

async function addRecordFB(tab, record) {
  if (rtdb) {
    return rtdb.ref(tab).push({ ...record, createdAt: Date.now() });
  }
  const db = loadLocalDB();
  db[tab].push({ ...record, id: String(Date.now()), createdAt: Date.now() });
  saveLocalDB(db);
  notifyLocal();
}

async function bulkAddRecordsFB(tab, records) {
  if (rtdb) {
    const updates = {};
    const now = Date.now();
    records.forEach(r => {
      const newKey = rtdb.ref(tab).push().key;
      updates[`${tab}/${newKey}`] = { ...r, createdAt: now };
    });
    return rtdb.ref().update(updates);
  }
  const db = loadLocalDB();
  const now = Date.now();
  records.forEach((r, idx) => {
    db[tab].push({ ...r, id: `${now}_${idx}`, createdAt: now });
  });
  saveLocalDB(db);
  notifyLocal();
}

async function deleteRecordFB(tab, id) {
  if (rtdb) {
    return rtdb.ref(`${tab}/${id}`).remove();
  }
  const db = loadLocalDB();
  db[tab] = db[tab].filter(r => String(r.id) !== String(id));
  saveLocalDB(db);
  notifyLocal();
}

function dupKey(r) {
  return `${(r.cccd || '').trim()}_${(r.dob || '').trim()}`;
}

function getDuplicateCounts(db) {
  const counts = {};
  [...db.gift, ...db.trip].forEach(r => {
    const k = dupKey(r);
    if (k !== '_') counts[k] = (counts[k] || 0) + 1;
  });
  return counts;
}

// ===== PHÂN LUỒNG 9 TÀI KHOẢN MẸ & 499 TÀI KHOẢN CON =====
const PARENT_ACCOUNTS = [
  { username: "TK_THUAN_HOA", password: '123456', role: 'parent', fullName: "Công đoàn Phường Thuận Hoá", unit: "Công đoàn Phường Thuận Hoá", group: "CĐ PHƯỜNG THUẬN HÓA" },
  { username: "TK_PHU_XUAN", password: '123456', role: 'parent', fullName: "Công đoàn Phường Phú Xuân", unit: "Công đoàn Phường Phú Xuân", group: "CĐ PHƯỜNG PHÚ XUÂN" },
  { username: "TK_AN_CUU", password: '123456', role: 'parent', fullName: "Công đoàn Phường An Cựu", unit: "Công đoàn Phường An Cựu", group: "CĐ PHƯỜNG AN CỰU" },
  { username: "TK_VY_DA", password: '123456', role: 'parent', fullName: "Công đoàn Phường Vỹ Dạ", unit: "Công đoàn Phường Vỹ Dạ", group: "CĐ PHƯỜNG VỸ DẠ" },
  { username: "TK_HUONG_TRA", password: '123456', role: 'parent', fullName: "Công đoàn Phường Hương Trà", unit: "Công đoàn Phường Hương Trà", group: "CĐ PHƯỜNG HƯƠNG TRÀ" },
  { username: "TK_TO_1", password: '123456', role: 'parent', fullName: "Tổ công tác Số 1", unit: "Tổ công tác Số 1", group: "TỔ CÔNG TÁC SỐ 1" },
  { username: "TK_TO_2", password: '123456', role: 'parent', fullName: "Tổ công tác Số 2", unit: "Tổ công tác Số 2", group: "TỔ CÔNG TÁC SỐ 2" },
  { username: "TK_TO_3", password: '123456', role: 'parent', fullName: "Tổ công tác Số 3", unit: "Tổ công tác Số 3", group: "TỔ CÔNG TÁC SỐ 3" },
  { username: "TK_TO_4", password: '123456', role: 'parent', fullName: "Tổ công tác Số 4", unit: "Tổ công tác Số 4", group: "TỔ CÔNG TÁC SỐ 4" }
];

// Gộp 9 tài khoản mẹ vào danh sách tài khoản xác thực
if (typeof ACCOUNTS !== 'undefined' && Array.isArray(ACCOUNTS)) {
  PARENT_ACCOUNTS.forEach(pAcc => {
    if (!ACCOUNTS.some(a => a.username.toUpperCase() === pAcc.username.toUpperCase())) {
      ACCOUNTS.push(pAcc);
    }
  });
}

const PARENT_ASSIGNMENTS_KEY = 'congdoan_tet_2027_parent_assignments';
const parentAssignmentMap = {}; // childUsername -> parentUsername

function loadLocalParentAssignments() {
  try {
    return JSON.parse(localStorage.getItem(PARENT_ASSIGNMENTS_KEY)) || {};
  } catch {
    return {};
  }
}

function saveLocalParentAssignments(map) {
  localStorage.setItem(PARENT_ASSIGNMENTS_KEY, JSON.stringify(map));
}

function syncParentAssignments(rawObj) {
  Object.keys(parentAssignmentMap).forEach(k => delete parentAssignmentMap[k]);
  if (!rawObj || typeof rawObj !== 'object') return;
  Object.entries(rawObj).forEach(([childKey, parentVal]) => {
    const cKey = String(childKey || '').trim().toUpperCase();
    const pVal = String(parentVal || '').trim().toUpperCase();
    if (cKey && pVal) {
      parentAssignmentMap[cKey] = pVal;
    }
  });
}

syncParentAssignments(loadLocalParentAssignments());

const parentAssignmentListeners = [];
function notifyParentAssignmentListeners() {
  parentAssignmentListeners.forEach(fn => fn({ ...parentAssignmentMap }));
}

function subscribeParentAssignments(onUpdate) {
  if (typeof onUpdate === 'function') {
    parentAssignmentListeners.push(onUpdate);
    onUpdate({ ...parentAssignmentMap });
  }
  if (rtdb) {
    rtdb.ref('parentAssignments').on('value', snap => {
      syncParentAssignments(snap.val() || {});
      saveLocalParentAssignments(parentAssignmentMap);
      notifyParentAssignmentListeners();
    });
  }
}

if (rtdb) {
  subscribeParentAssignments();
}

function getParentAccountByUsername(parentUsername) {
  const p = String(parentUsername || '').trim().toUpperCase();
  return PARENT_ACCOUNTS.find(acc => acc.username.toUpperCase() === p) || null;
}

function getChildSelectedParent(childUsername) {
  const c = String(childUsername || '').trim().toUpperCase();
  const pUsername = parentAssignmentMap[c] || '';
  return getParentAccountByUsername(pUsername);
}

async function setChildParentFB(childUsername, parentUsername) {
  const c = String(childUsername || '').trim().toUpperCase();
  const p = String(parentUsername || '').trim().toUpperCase();
  const parentObj = getParentAccountByUsername(p);
  if (!c || !parentObj) {
    return { ok: false, message: 'Vui lòng chọn tài khoản mẹ hợp lệ.' };
  }

  if (rtdb) {
    await rtdb.ref(`parentAssignments/${c}`).set(parentObj.username);
  }
  parentAssignmentMap[c] = parentObj.username;
  saveLocalParentAssignments(parentAssignmentMap);
  notifyParentAssignmentListeners();

  // Cập nhật lại session nếu tài khoản con đang đăng nhập
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw) {
      const sess = JSON.parse(raw);
      if (String(sess.username || '').toUpperCase() === c) {
        sess.parentId = parentObj.username;
        sess.parentName = parentObj.fullName;
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      }
    }
  } catch {}

  return { ok: true, parent: parentObj, message: `Đã liên kết với ${parentObj.fullName}.` };
}

// Tự gắn parentId / parentName khi tài khoản con thêm hồ sơ / nộp file
const _origAddRecordFB = typeof addRecordFB === 'function' ? addRecordFB : null;
if (_origAddRecordFB) {
  addRecordFB = async function(tab, record) {
    let sess = null;
    try { sess = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null'); } catch {}
    const cUser = String(record.createdBy || record.username || (sess && sess.username) || '').trim().toUpperCase();
    const linkedParent = getChildSelectedParent(cUser);
    const enriched = {
      ...record,
      createdBy: cUser || record.createdBy || '',
      parentId: record.parentId || (linkedParent ? linkedParent.username : ''),
      parentName: record.parentName || (linkedParent ? linkedParent.fullName : '')
    };
    return _origAddRecordFB(tab, enriched);
  };
}

const _origBulkAddRecordsFB = typeof bulkAddRecordsFB === 'function' ? bulkAddRecordsFB : null;
if (_origBulkAddRecordsFB) {
  bulkAddRecordsFB = async function(tab, records) {
    let sess = null;
    try { sess = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null'); } catch {}
    const enrichedList = (records || []).map(record => {
      const cUser = String(record.createdBy || record.username || (sess && sess.username) || '').trim().toUpperCase();
      const linkedParent = getChildSelectedParent(cUser);
      return {
        ...record,
        createdBy: cUser || record.createdBy || '',
        parentId: record.parentId || (linkedParent ? linkedParent.username : ''),
        parentName: record.parentName || (linkedParent ? linkedParent.fullName : '')
      };
    });
    return _origBulkAddRecordsFB(tab, enrichedList);
  };
}

// Lọc dữ liệu/nộp file chỉ thuộc các tài khoản con đã chọn tài khoản mẹ hiện tại
function getDataForParentAccount(db, parentUsername) {
  const p = String(parentUsername || '').trim().toUpperCase();
  const managedChildUsernames = new Set(
    Object.entries(parentAssignmentMap)
      .filter(([, pVal]) => String(pVal || '').trim().toUpperCase() === p)
      .map(([cKey]) => String(cKey || '').trim().toUpperCase())
  );

  const managedUnits = new Set(
    ACCOUNTS
      .filter(acc => acc.role === 'cdcs' && managedChildUsernames.has(String(acc.username || '').trim().toUpperCase()))
      .map(acc => String(acc.unit || '').trim())
      .filter(Boolean)
  );

  const matchRow = (r) => {
    if (!r) return false;
    const rowParent = String(r.parentId || '').trim().toUpperCase();
    const rowCreator = String(r.createdBy || r.username || '').trim().toUpperCase();
    const rowUnit = String(r.unit || '').trim();
    if (rowParent) return rowParent === p;
    if (rowCreator) return managedChildUsernames.has(rowCreator);
    return managedUnits.has(rowUnit);
  };

  return {
    managedChildUsernames,
    gift: (db && Array.isArray(db.gift) ? db.gift : []).filter(matchRow),
    trip: (db && Array.isArray(db.trip) ? db.trip : []).filter(matchRow)
  };
}

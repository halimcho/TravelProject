const dict = {
  ko: {
    brand: '여행을 떠나',
    theme: '테마',
    language: '언어',
    light: '라이트',
    dark: '다크',
    english: '영어',
    korean: '한국어',
    device_view: '화면',
    mobile: '모바일',
    desktop: '데스크톱',

    home: '홈',
    products: '상품',
    cart: '장바구니',
    profile: '프로필',
    mypage: '마이페이지',
    seller_center: '판매자센터',
    admin: '관리자',
    login: '로그인',
    logout: '로그아웃',
    notices: '공지사항',
    support: '문의하기',
    deals: '특가',
    popular: '인기 여행지',
    customer_support: '고객지원',
    recommend: '추천',

    profile_overview: '프로필',
    profile_edit: '프로필 수정',
    profile_security: '보안 설정',
    save: '저장',
    name: '이름',
    email: '이메일',
    phone: '전화번호',
    address: '주소',

    email_change: '이메일 변경',
    current_password: '현재 비밀번호',
    new_password: '새 비밀번호',
    confirm_new_password: '새 비밀번호 확인',
    change_email_success: '이메일이 변경되었습니다.',
    change_password_success: '비밀번호가 변경되었습니다.',
    password_mismatch: '새 비밀번호가 일치하지 않습니다.',

    signup: '회원가입',
    required_order_text: '필수 항목을 순서대로 입력하세요',
    role_user: '일반 고객',
    role_seller: '판매자',
    role_user_desc: '구매, 리뷰, 예약 관리',
    role_seller_desc: '상품 등록과 포트폴리오 제공',
    join: '가입',
    processing: '처리중...',
    invalid_phone: '전화번호 형식을 확인하세요',
    reset_code: '재설정 코드',
    change: '변경',

    quantity: '수량',
    add_to_cart: '장바구니 담기',
    checkout: '결제',
    subtotal: '소계',
    total: '합계',
    empty_cart: '담긴 상품이 없습니다',
    pay: '결제하기',
    delete: '삭제',
    no_products: '표시할 상품이 없습니다.',

  },
  en: {
    brand: "Let's Travel",
    theme: 'Theme',
    language: 'Language',
    light: 'Light',
    dark: 'Dark',
    english: 'English',
    korean: 'Korean',
    device_view: 'View',
    mobile: 'Mobile',
    desktop: 'Desktop',

    home: 'Home',
    products: 'Products',
    cart: 'Cart',
    profile: 'Profile',
    mypage: 'My Page',
    seller_center: 'Seller Center',
    admin: 'Admin',
    login: 'Login',
    logout: 'Logout',
    notices: 'Notices',
    support: 'Support',
    deals: 'Deals',
    popular: 'Popular',
    customer_support: 'Support',
    recommend: 'Recommend',

    profile_overview: 'Profile',
    profile_edit: 'Edit Profile',
    profile_security: 'Security',
    save: 'Save',
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    address: 'Address',

    email_change: 'Change Email',
    current_password: 'Current Password',
    new_password: 'New Password',
    confirm_new_password: 'Confirm New Password',
    change_email_success: 'Email has been updated.',
    change_password_success: 'Password has been updated.',
    password_mismatch: 'New passwords do not match.',

    signup: 'Sign up',
    required_order_text: 'Please enter the required fields in order.',
    role_user: 'Customer',
    role_seller: 'Seller',
    role_user_desc: 'Purchases, reviews, reservation management',
    role_seller_desc: 'Products & portfolio for sellers',
    join: 'Join',
    processing: 'Processing...',
    invalid_phone: 'Please check your phone number format.',
    reset_code: 'Reset Code',
    change: 'Change',

    quantity: 'Qty',
    add_to_cart: 'Add to Cart',
    checkout: 'Checkout',
    subtotal: 'Subtotal',
    total: 'Total',
    empty_cart: 'Your cart is empty',
    pay: 'Pay',
    delete: 'Delete',
    no_products: 'No products to show.',

  }
}

export function t(key){
  const lang = getLang()
  return (dict[lang] && dict[lang][key]) || dict.ko[key] || key
}

export function setLang(l){
  localStorage.setItem('lang', l)
  window.dispatchEvent(new Event('langchange'))
}

export function getLang(){
  return localStorage.getItem('lang') || 'ko'
}

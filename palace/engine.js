// 멈춘 밤의 궁궐: 카드와 규칙 (화면과 분리된 순수 로직)
'use strict';
const LIMIT_MS = 90 * 60 * 1000, WRONG = 60;
// 종류: scene 장소, red 빨강, blue 파랑, grey 정보, machine 장치, code 자물쇠, doll 인형, result 결과, penalty 벌칙
// links: 이 카드에 보이는 번호. solve: 장치·자물쇠를 풀었을 때 나오는 카드. drop: 나올 때 치우는 카드.
const ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
const HOURS = ['자시', '축시', '인시', '묘시', '진시', '사시', '오시', '미시', '신시', '유시', '술시', '해시'];
const DIPPER = [0, 1, 2, 3, 4, 5, 6];
const CARDS = {
  // ── 1장 달맞이 마당
  1: { type: 'scene', title: '달맞이 마당', links: [12, 25, 7, 40, 19],
    text: '등 뒤에서 문이 닫혔어요. 담장 너머 도시의 불빛은 사라지고, 커다란 달만 꼼짝 않고 떠 있어요. 마당에는 꺼진 석등이 있고, 누각으로 가는 문에는 청사초롱 여섯 개가 걸려 있어요.',
    hints: ['그림 속 번호를 눌러 카드를 모두 펼쳐 보세요. 빨강과 파랑은 결합할 수 있어요.', '부싯돌(12)과 석등(25)을 결합하세요.'] },
  7: { type: 'grey', title: '야간 관람 안내문',
    text: '관람객에게 나눠 준 안내문이에요. 밤 시간을 나누는 법과 종 치는 횟수가 적혀 있어요.',
    hints: ['지금 바로 쓰이지는 않아요. 마지막에 꼭 다시 보게 돼요.', '초경은 술시에 시작하고 한 경마다 한 시씩 지나가요. 그러면 오경은 인시예요. 파루는 33번이에요.'] },
  12: { type: 'red', title: '부싯돌', text: '맞부딪치면 불꽃이 튀는 돌 한 쌍이에요. 순라꾼이 떨어뜨렸나 봐요.',
    hints: ['불을 붙일 곳을 찾아보세요.', '꺼진 석등(25)과 결합하세요.'] },
  25: { type: 'blue', title: '꺼진 석등', text: '마당 한가운데 석등이에요. 심지는 멀쩡한데 불이 꺼졌어요.',
    hints: ['불씨가 필요해요.', '부싯돌(12)과 결합하세요.'] },
  19: { type: 'red', title: '싸리 빗자루', text: '마당을 쓸던 커다란 빗자루예요. 꽤 튼튼해요.',
    hints: ['쓸어 낼 것이 나올 때까지 갖고 계세요.', '후원의 낙엽 더미(47)와 결합하세요.'] },
  37: { type: 'grey', title: '담장에 비친 그림자', drop: [12, 25],
    text: '석등에 불이 붙자 담장에 그림자가 떠올랐어요. 초롱 여섯 개인데, 어떤 것은 환하고 어떤 것은 어두워요.',
    hints: ['마당 어딘가에 초롱이 여섯 개 있었죠?', '청사초롱(40)을 그림자와 똑같이 켜세요.'] },
  40: { type: 'machine', machine: 'lamps', goal: [1, 0, 1, 1, 0, 1], title: '여섯 청사초롱', solve: [2], clear: [40, 37],
    text: '초롱을 건드리면 그 초롱과 바로 옆 초롱이 함께 켜지거나 꺼져요. 알맞게 켜야 누각문이 열려요.',
    hints: ['켜야 할 모양은 담장에 비친 그림자(37)에 있어요. 같은 초롱을 두 번 누르면 원래대로예요. 왼쪽 끝부터 맞춰 보세요.', '왼쪽부터 첫째, 둘째, 넷째, 다섯째... 헷갈리면 "모두 끄기"를 누르고 LAMPKEY번째 초롱을 한 번씩 누르세요.'] },
  44: { type: 'penalty', penalty: 120, title: '빗자루에 붙은 불', text: '빗자루로 석등을 쑤시다 끝에 불똥이 튀었어요! 발로 밟아 끄느라 진땀을 뺐어요.' },

  // ── 2장 물시계 누각
  2: { type: 'scene', title: '물시계 누각', links: [8, 11, 21, 83, 34, 46],
    text: '스스로 시각을 알리는 물시계, 자격루가 멈춰 있어요. 종과 북과 징은 그대로인데 그것을 치던 인형이 모두 사라졌어요. 누각에는 서고, 소주방, 후원으로 가는 문이 있어요.',
    hints: ['세 문은 저마다 여는 법이 달라요. 서고 문(21)부터 살펴보세요.', '서고 문은 십이지, 소주방 문은 열쇠, 후원 문은 산가지 숫자로 열어요.'] },
  8: { type: 'machine', machine: 'clock', title: '멈춘 자격루', links: [23],
    text: '인형 자리 셋이 비었고 물도 말랐어요. 모두 되돌린 뒤 시각을 맞추고 종을 쳐야 새벽이 와요.',
    hints: ['인형 셋과 물이 있어야 움직여요. 그리고 그림 속 기둥 뒤에 무언가 걸려 있어요.', '기둥 뒤 이름표에 23이 있어요. 마지막 답은 오경, 호랑이, 33번이에요.'] },
  11: { type: 'grey', title: '장인의 쪽지',
    text: '자격루를 돌보던 장인이 급히 남긴 쪽지예요.',
    hints: ['인형이 있는 곳을 알려 줘요. 서고, 소주방, 후원이에요.', '종 인형은 서고, 북 인형은 소주방, 징 인형은 후원에 있어요.'] },
  21: { type: 'machine', machine: 'zodiac', answer: 3, title: '서고 문의 십이지', solve: [3], clear: [21],
    text: '문에 둥근 판이 달려 있고 이렇게 새겨져 있어요. "한밤 자정을 지키는 짐승에서 셋을 더 세어라. 달에 사는 이가 문을 연다."',
    hints: ['자정을 지키는 짐승은 십이지 시간표(83)에서 찾을 수 있어요.', '자정은 쥐. 소, 호랑이, 토끼로 셋을 세면 토끼예요.'] },
  83: { type: 'grey', title: '십이지 시간표',
    text: '하루를 열둘로 나눠 짐승이 한 시씩 지켜요. 한 시는 지금의 두 시간이에요.',
    hints: ['맨 위 쥐가 자정을 지켜요. 시계 방향으로 돌아요.', '서고 문과 마지막 자격루에서 써요. 인시는 호랑이예요.'] },
  34: { type: 'blue', title: '소주방 문', text: '음식 냄새가 솔솔 나는 문이에요. 묵직한 물고기 모양 자물쇠가 걸려 있어요.',
    hints: ['열쇠가 필요해요. 이 누각 안에 숨어 있어요.', '자격루(8) 그림의 기둥 뒤에서 23을 찾아 결합하세요.'] },
  23: { type: 'red', title: '물고기 열쇠', text: '기둥 뒤에 걸려 있던 놋쇠 열쇠예요. 손잡이가 물고기 꼬리 모양이에요.',
    hints: ['물고기 모양 자물쇠가 있었죠?', '소주방 문(34)과 결합하세요.'] },
  46: { type: 'code', code: '6384', title: '후원 문', solve: [5], clear: [46],
    text: '네 자리 숫자로 여는 문이에요. 문 위에 짧은 막대가 가지런히 새겨져 있어요.',
    hints: ['막대는 옛사람들이 셈할 때 쓰던 산가지예요. 읽는 법은 서고에 있어요.', '산가지 셈법 책(52)을 보고 왼쪽부터 읽으면 6384예요.'] },

  // ── 3장 서고 (종 인형)
  3: { type: 'scene', title: '캄캄한 서고', dark: true, links: [52, 17, 48, 33, 82, 26, 24],
    text: '창문이 모두 닫힌 서고예요. 등불 하나를 들고 천천히 비춰 보세요. 책장 사이 어딘가에서 작은 종소리가 들린 것 같아요.',
    hints: ['등불을 움직여 구석구석 비춰 보세요. 번호가 모두 일곱 개 있어요.', '번호는 17, 24, 26, 33, 48, 52, 82예요.'] },
  52: { type: 'grey', title: '산가지 셈법', text: '막대를 늘어놓아 숫자를 나타내는 법을 적은 책이에요. 자리가 바뀔 때마다 세우고 눕히기를 번갈아 해요.',
    hints: ['막대가 그려진 곳을 다른 데서 봤죠?', '후원 문(46)의 막대를 읽을 때 써요.'] },
  17: { type: 'red', title: '먹', text: '소나무 그을음으로 만든 단단한 먹이에요. 이대로는 아무것도 찍을 수 없어요.',
    hints: ['먹은 물과 함께 갈아야 해요.', '벼루(48)와 결합하세요.'] },
  48: { type: 'blue', title: '물 고인 벼루', text: '방금 전까지 누가 쓴 것처럼 물이 고여 있어요. 곁에 붓이 놓여 있어요.',
    hints: ['벼루에 갈 것이 필요해요.', '먹(17)과 결합하세요.'] },
  65: { type: 'red', title: '먹물 머금은 붓', drop: [17, 48], text: '먹을 곱게 갈아 붓을 적셨어요. 무엇이든 칠할 수 있어요.',
    hints: ['글자가 새겨져 있지만 읽기 어려운 것이 있었죠?', '새김판(33)과 결합하세요.'] },
  33: { type: 'blue', title: '닳은 새김판', text: '글자를 거꾸로 새긴 나무판이에요. 닳아서 눈으로는 읽을 수 없어요. 먹물을 칠해 종이에 찍으면 보일지도 몰라요.',
    hints: ['마른 먹으로 문지르면 망가져요. 먹물이 필요해요.', '먹물 머금은 붓(65)과 결합하세요.'] },
  98: { type: 'grey', title: '찍어 낸 글', drop: [65, 33], text: '종이에 또렷한 글이 찍혔어요. 책을 꽂는 차례를 말하는 것 같아요.',
    hints: ['해가 지나가는 방위의 차례예요. 방위마다 빛깔이 있어요.', '동, 남, 서, 북 차례예요. 오방 그림(82)으로 빛깔을 찾아 책장(26)에 꽂으세요.'] },
  82: { type: 'grey', title: '오방 그림', text: '다섯 방위를 지키는 빛깔과 신령을 그린 그림이에요.',
    hints: ['방위와 빛깔을 짝지어 줘요.', '동은 파랑, 남은 빨강, 서는 하양, 북은 검정이에요.'] },
  26: { type: 'machine', machine: 'keys', title: '비밀 책장', answer: '청적백흑', solve: [61], clear: [26, 98, 82],
    keys: [{ n: '황', c: '#e0ae2e', s: '노란 책' }, { n: '흑', c: '#2b2b33', s: '검은 책' }, { n: '적', c: '#c93a32', s: '붉은 책' }, { n: '청', c: '#2c62b8', s: '푸른 책' }, { n: '백', c: '#f2ecdc', s: '하얀 책' }],
    fail: '책장이 덜컹하더니 책이 와르르 쏟아졌어요. 1분이 깎였어요.', go: '이 차례로 꽂기',
    text: '책 네 권이 들어갈 빈칸이 있어요. 알맞은 차례로 꽂으면 뒤쪽이 열릴 것 같아요.',
    hints: ['차례는 새김판(33)을 찍어 보면 나와요.', '파랑, 빨강, 하양, 검정 차례로 꽂으세요.'] },
  61: { type: 'doll', title: '종 치는 인형', text: '책장 뒤 작은 방에서 나무 인형이 두 팔을 번쩍 들고 있어요. 시각마다 종을 치던 인형이에요!' },
  24: { type: 'blue', title: '백지 편지', text: '아무것도 적히지 않은 편지예요. 코를 대니 새콤한 귤 냄새가 나요.',
    hints: ['과일즙으로 쓴 글씨는 어떻게 하면 보일까요?', '열이 필요해요. 소주방에서 만드는 달군 인두(62)와 결합하세요.'] },
  50: { type: 'penalty', penalty: 60, title: '더러워진 새김판', text: '마른 먹으로 판을 박박 문질렀더니 가루만 잔뜩 끼었어요. 하나하나 털어 냈어요.' },
  67: { type: 'penalty', penalty: 60, title: '엎지른 벼루', text: '빗자루 자루로 벼루를 툭! 바닥에 번진 물을 닦고 다시 채웠어요.' },

  // ── 4장 소주방 (북 인형)
  57: { type: 'scene', title: '한밤의 소주방', drop: [23, 34], links: [10, 56, 68, 45, 13, 49],
    text: '임금님 상을 차리던 부엌이에요. 아궁이는 식었고, 뒤주 옆에서 작은 도깨비가 북을 끌어안고 훌쩍여요.',
    hints: ['도깨비는 배가 고픈가 봐요. 뒤주(68)를 열어 보세요.', '저울(10)로 곡식 무게를 재고, 찢긴 조리서(56)의 차례로 숫자를 이으세요.'] },
  10: { type: 'machine', machine: 'scale', title: '양팔 저울', items: [['팥', 7, '#8d2f2b'], ['콩', 4, '#d9b45a'], ['쌀', 9, '#f4efe2'], ['깨', 2, '#4b4038']],
    text: '한쪽에 곡식 주머니를, 다른 쪽에 추를 올려 무게를 재요. 추는 한 냥부터 아홉 냥까지 있어요.',
    hints: ['수평이 되는 추를 찾으면 그게 그 곡식의 무게예요. 가운데부터 재면 빨라요.', '팥 7냥, 콩 4냥, 쌀 9냥, 깨 2냥이에요.'] },
  56: { type: 'machine', machine: 'overlay', word: '쌀 깨 팥 콩', title: '갈라진 조리서', text: '세로로 잘게 갈라진 조리서예요. 겹친 종이를 밀어 맞추면 글씨가 보일 것 같아요. 아래에 "이 차례로 달아라"라고 적혀 있어요.',
    hints: ['아래 막대를 천천히 밀어 글씨가 이어지는 곳을 찾으세요.', '맞추면 쌀, 깨, 팥, 콩이에요.'] },
  68: { type: 'code', code: '9274', title: '잠긴 뒤주', solve: [15, 74], clear: [68, 10, 56],
    text: '곡식과 귀한 간식을 넣어 두는 뒤주예요. 자물쇠에 숫자 네 개를 맞춰야 해요. 뚜껑에 저울이 그려져 있어요.',
    hints: ['곡식의 무게와 조리서의 차례가 필요해요.', '쌀 9, 깨 2, 팥 7, 콩 4. 답은 9274예요.'] },
  15: { type: 'red', title: '꿀떡 한 접시', text: '반질반질 윤이 나는 꿀떡이에요. 누구라도 울음을 그칠 것 같아요.',
    hints: ['누가 배고파 보였나요?', '훌쩍이는 도깨비(45)와 결합하세요.'] },
  74: { type: 'grey', title: '장단 악보', text: '네모 칸마다 장구 소리를 적은 악보예요. 동그라미는 손바닥, 막대는 채로 치라는 뜻이에요.',
    hints: ['동그라미와 막대가 겹치면 두 손을 함께 치라는 뜻이에요.', '덩, 덩, 덕, 쿵, 덕이에요.'] },
  45: { type: 'blue', title: '훌쩍이는 도깨비', text: '"북 치는 인형은 못 줘. 배고프고 심심하단 말이야." 북을 꼭 끌어안고 놓지 않아요.',
    hints: ['겁을 주면 안 돼요. 맛있는 것을 줘 보세요.', '꿀떡(15)과 결합하세요.'] },
  60: { type: 'machine', machine: 'keys', title: '도깨비와 장단 놀이', drop: [15, 45], answer: '덩덩덕쿵덕', solve: [63], clear: [60, 74], drum: true,
    keys: [{ n: '덩', c: '#9c4a1e', s: '두 손 함께' }, { n: '쿵', c: '#2f6b5e', s: '왼손 손바닥' }, { n: '덕', c: '#b5892a', s: '오른손 채' }, { n: '더러러', c: '#5b4a7a', s: '채 굴리기' }],
    fail: '"에이, 그 장단이 아니야!" 도깨비가 고개를 저어요. 1분이 깎였어요.', go: '이대로 치기',
    text: '떡을 먹고 기분이 풀린 도깨비가 장구를 꺼내 왔어요. "뒤주에 있던 악보대로 쳐 주면 인형을 돌려줄게!"',
    hints: ['장단 악보(74)를 보고 왼쪽부터 차례로 쳐요. 빈칸은 쉬어요.', '덩, 덩, 덕, 쿵, 덕이에요.'] },
  63: { type: 'doll', title: '북 치는 인형', text: '도깨비가 품에서 나무 인형을 꺼내 줬어요. 경마다 북을 치던 인형이에요! "또 놀러 와!"' },
  13: { type: 'red', title: '마른 장작', text: '바싹 마른 소나무 장작이에요. 불이 금방 붙겠어요.',
    hints: ['불씨가 남은 곳이 있어요.', '아궁이(49)와 결합하세요.'] },
  49: { type: 'blue', title: '식어 가는 아궁이', text: '재 속에 빨간 불씨가 조금 남아 있어요. 곁에 옷 다리는 인두가 꽂혀 있어요.',
    hints: ['땔감이 있으면 되살릴 수 있어요.', '장작(13)과 결합하세요.'] },
  62: { type: 'red', title: '달군 인두', drop: [13, 49], text: '아궁이 불에 인두를 알맞게 달궜어요. 종이를 살짝 데우기에 딱 좋아요.',
    hints: ['데우면 비밀이 드러나는 종이가 있어요.', '서고의 백지 편지(24)와 결합하세요.'] },
  86: { type: 'grey', title: '나타난 글씨', drop: [62, 24], text: '종이를 데우자 갈색 글씨가 서서히 떠올랐어요. 후원 징검다리를 건너는 비밀이에요.',
    hints: ['날짜마다 달 모양이 달라요. 후원에 달 모양을 알려 주는 것이 있어요.', '달력 병풍(51)에서 날짜의 달을 찾아 징검다리(20)를 그 차례로 밟으세요.'] },
  58: { type: 'penalty', penalty: 120, title: '도깨비장난', text: '장작을 들고 겁을 주자 도깨비가 더 크게 울며 온 부엌의 그릇을 공중에 띄웠어요. 하나하나 받아 내려놨어요.' },

  // ── 5장 후원 (징 인형)
  5: { type: 'scene', title: '달 뜬 후원', links: [20, 47, 31, 51],
    text: '연못에 달이 비쳐요. 물 한가운데 정자로 가는 징검다리가 있고, 물속에서 커다란 잉어가 맴돌아요. 나무 밑에는 낙엽이 수북해요.',
    hints: ['정자로 건너가는 일과 잉어를 만나는 일, 두 가지가 있어요.', '빗자루(19)로 낙엽(47)을 쓸고, 편지(24)를 데워 징검다리(20)의 비밀을 알아내세요.'] },
  51: { type: 'grey', title: '달력 병풍', text: '음력 날짜마다 달이 어떤 모양인지 그린 병풍이에요. 오른쪽이 밝은 달과 왼쪽이 밝은 달은 서로 달라요.',
    hints: ['차오르는 달은 오른쪽부터, 이우는 달은 왼쪽이 밝아요.', '징검다리(20)의 달 모양을 날짜로 바꿀 때 써요.'] },
  20: { type: 'machine', machine: 'stones', title: '달 징검다리', rows: ['eba', 'dcb', 'bad', 'bed', 'ade'], answer: 'acbde', solve: [78], clear: [20, 86, 51],
    text: '돌마다 달이 새겨져 있어요. 아래쪽 물가에서 시작해 줄마다 돌 하나씩, 모두 다섯 번 밟고 건너요.',
    hints: ['밟는 차례는 서고의 백지 편지(24)에 숨어 있어요.', '아래부터 초승달(오른쪽이 가늘게 밝음), 보름달, 오른쪽 반달, 왼쪽 반달, 그믐달(왼쪽이 가늘게 밝음)이에요.'] },
  47: { type: 'blue', title: '낙엽 더미', text: '연못가에 쌓인 낙엽이에요. 속에서 고소한 냄새가 나요.',
    hints: ['쓸어 낼 도구가 있었죠?', '싸리 빗자루(19)와 결합하세요.'] },
  66: { type: 'red', title: '물고기 밥 주머니', drop: [19, 47], text: '낙엽을 쓸어 내자 후원지기가 두고 간 주머니가 나왔어요. 고소한 물고기 밥이 가득해요.',
    hints: ['누가 먹을까요?', '연못 잉어(31)와 결합하세요.'] },
  31: { type: 'blue', title: '연못 잉어', text: '사람만 한 비단잉어예요. 입에 반짝이는 것을 물고 있는데 좀처럼 다가오지 않아요.',
    hints: ['맛있는 것이 있으면 다가올 거예요.', '물고기 밥(66)과 결합하세요.'] },
  97: { type: 'result', title: '잉어의 선물', drop: [66, 31], reveals: [16], text: '밥을 뿌리자 잉어가 다가와 입에 문 것을 손바닥에 톡 뱉어 놓고 유유히 사라졌어요.' },
  16: { type: 'red', title: '은빛 열쇠', text: '연꽃 무늬를 새긴 작은 은열쇠예요. 물기가 달빛에 반짝여요.',
    hints: ['연꽃 무늬가 있는 잠긴 것을 찾아보세요.', '정자에 있는 연꽃 함(78)과 결합하세요. 징검다리(20)를 건너야 해요.'] },
  78: { type: 'blue', title: '연꽃 함', text: '정자 마루에 놓인 나무 함이에요. 연꽃 장식 한가운데 작은 열쇠 구멍이 있어요. 흔들면 징 소리가 나요.',
    hints: ['연꽃 무늬 열쇠가 필요해요.', '은빛 열쇠(16)와 결합하세요. 잉어가 갖고 있었어요.'] },
  94: { type: 'doll', title: '징 치는 인형', drop: [16, 78], text: '함 속에 나무 인형이 비단에 싸여 있어요. 경과 경 사이, 점마다 징을 치던 인형이에요!' },

  // ── 6장 관천대와 새벽
  99: { type: 'result', title: '제자리로 돌아온 세 인형', reveals: [6], clear: [3, 57, 5, 11, 52, 46, 19],
    text: '세 인형이 스르르 제자리로 걸어가 섰어요. 그러자 천장이 열리며 별을 보는 관천대로 가는 계단이 내려왔어요. 이제 물을 채우고 때를 맞추면 돼요.' },
  6: { type: 'scene', title: '별 보는 관천대', links: [87, 89, 90],
    text: '별이 쏟아질 듯해요. 돌난간에 별을 짚는 하늘 판이 있고, 물시계로 이어지는 물통도 보여요.',
    hints: ['하늘 판(87)으로 때를 알아내고, 물통(89)으로 물을 채워요.', '천문도(90)의 북두칠성을 하늘 판(87)에서 찾아 짚으세요.'] },
  90: { type: 'grey', title: '천문도 조각', text: '북두칠성이 그려진 별 지도예요. 별은 밤새 돌기 때문에 지금 하늘에서는 다르게 누워 있을 거예요.',
    hints: ['국자 모양을 통째로 돌려서 떠올려 보세요.', '별 넷이 만드는 네모와 그 모서리에서 뻗은 셋을 하늘 판(87)에서 찾으세요.'] },
  87: { type: 'machine', machine: 'stars', title: '하늘 판', solve: [92], clear: [87, 90],
    text: '지금 하늘을 그대로 비추는 판이에요. 북두칠성 일곱 별을 짚으면 때를 알려 준대요.',
    hints: ['천문도(90)의 국자가 거의 뒤집혀 있어요. 오른쪽 아래에 국자 그릇이 있어요.', '오른쪽 아래의 네모 별 넷과, 거기서 왼쪽 위로 굽어 이어지는 별 셋이에요.'] },
  92: { type: 'grey', title: '북두가 알려 준 때', text: '일곱 별이 이어지며 판에 글이 떠올랐어요.',
    hints: ['밤의 마지막은 몇 경일까요? 관람 안내문(7)을 다시 보세요.', '오경은 인시, 인시의 짐승은 호랑이(83). 통행금지를 푸는 파루는 33번이에요.'] },
  89: { type: 'machine', machine: 'jugs', title: '물통 두 개', solve: [93], clear: [89],
    text: '세 되들이와 다섯 되들이 물통이에요. 눈금은 없어요. 자격루에는 정확히 넉 되를 부어야 해요.',
    hints: ['다섯 되를 가득 채워 세 되 통에 부으면 얼마가 남을까요?', '큰 통 채우기, 작은 통으로 옮기기, 작은 통 비우기, 옮기기, 큰 통 채우기, 옮기기. 큰 통에 넉 되가 남아요.'] },
  93: { type: 'result', title: '흐르기 시작한 물', text: '넉 되의 물이 항아리를 타고 졸졸 흘러내려요. 자격루의 톱니가 천천히 돌기 시작했어요.' },
};
const COMBOS = { '12+25': 37, '23+34': 57, '17+48': 65, '33+65': 98, '24+62': 86, '15+45': 60, '13+49': 62, '19+47': 66, '31+66': 97, '16+78': 94,
  '19+25': 44, '17+33': 50, '19+48': 67, '13+45': 58 };
const DOLLS = [61, 63, 94];
const FINAL = '오경,호랑이,33번';

function newState(now) { return { v: 1, table: [], seen: [], gone: [], penalty: 0, hints: [], m: {}, activeMs: 0, runFrom: now, paused: false, won: false, wonMs: 0, wrong: 0 }; }
function elapsed(st, now) { return st.won ? st.wonMs : st.activeMs + (st.paused || st.runFrom == null ? 0 : now - st.runFrom) + st.penalty * 1000; }
const timeLeft = (st, now) => LIMIT_MS - elapsed(st, now);
function pause(st, now) { if (st.paused || st.won) return; st.activeMs += now - st.runFrom; st.paused = true; st.runFrom = null; }
function resume(st, now) { if (!st.paused || st.won) return; st.paused = false; st.runFrom = now; }
const onTable = (st, n) => st.table.includes(n), seen = (st, n) => st.seen.includes(n);
function discard(st, n) { st.table = st.table.filter(x => x !== n); if (!st.gone.includes(n)) st.gone.push(n); }
function reveal(st, n, out) {
  if (seen(st, n)) return;
  const c = CARDS[n]; st.seen.push(n); out.push(n);
  if (c.type === 'penalty') { st.penalty += c.penalty; return; }
  if (c.type !== 'result' && c.type !== 'doll') st.table.push(n);
  for (const d of [...(c.drop || []), ...(c.clear && c.type === 'result' ? c.clear : [])]) discard(st, d);
  for (const r of c.reveals || []) reveal(st, r, out);
  if (c.type === 'doll' && DOLLS.every(d => seen(st, d))) reveal(st, 99, out);
}
function start(st) { const out = []; reveal(st, 1, out); return out; }
function visible(st) { const s = new Set(); for (const n of st.table) for (const l of CARDS[n].links || []) s.add(l); return s; }
function pull(st, n) {
  n = Number(n);
  if (onTable(st, n)) return { ok: false, msg: `${n}번은 이미 펼쳐 놓았어요.` };
  if (seen(st, n)) return { ok: false, msg: `${n}번은 이미 쓴 카드예요.` };
  if (!CARDS[n] || !visible(st).has(n)) return { ok: false, msg: `${n}번은 지금 어디에도 보이지 않아요. 그림을 더 살펴보세요.` };
  const out = []; reveal(st, n, out); return { ok: true, out };
}
function combine(st, a, b) {
  a = Number(a); b = Number(b);
  if (!onTable(st, a) || !onTable(st, b)) return { ok: false, msg: '테이블에 있는 카드 두 장을 골라요.' };
  if ([CARDS[a].type, CARDS[b].type].sort().join() !== 'blue,red') return { ok: false, msg: '빨강 한 장과 파랑 한 장만 결합할 수 있어요.' };
  const r = COMBOS[[a, b].sort((x, y) => x - y).join('+')];
  if (!r) return { ok: false, msg: `${a} + ${b} = ${a + b}. 이 둘은 서로 맞지 않아요.` };
  if (seen(st, r)) return { ok: false, msg: '그건 이미 해 봤다가 혼났잖아요. 다른 짝을 찾아요.' };
  const out = []; reveal(st, r, out); return { ok: true, out };
}
function solved(st, n) { const c = CARDS[n], out = []; for (const d of c.clear || []) discard(st, d); for (const r of c.solve || []) reveal(st, r, out); return { ok: true, out }; }
function wrong(st, msg) { st.penalty += WRONG; st.wrong++; return { ok: false, msg }; }
// 초롱: 누른 칸과 양옆이 함께 바뀌어요
function pressLamp(a, i) { return a.map((v, j) => Math.abs(i - j) <= 1 ? 1 - v : v); }
// 물통: [세 되 통, 다섯 되 통]
function jug([a, b], act) {
  if (act === 'fa') a = 3; if (act === 'fb') b = 5; if (act === 'ea') a = 0; if (act === 'eb') b = 0;
  if (act === 'ab') { const t = Math.min(a, 5 - b); a -= t; b += t; }
  if (act === 'ba') { const t = Math.min(b, 3 - a); b -= t; a += t; }
  return [a, b];
}
function operate(st, n, val, now) {
  const c = CARDS[n];
  if (!onTable(st, n)) return { ok: false, msg: '지금은 만질 수 없어요.' };
  if (c.type === 'code') return String(val) === c.code ? solved(st, n) : wrong(st, '덜컥… 열리지 않아요. 1분이 깎였어요.');
  switch (c.machine) {
    case 'lamps': return val.join() === c.goal.join() ? solved(st, n) : { ok: false };
    case 'zodiac': return Number(val) === c.answer ? solved(st, n) : wrong(st, `${ANIMALS[val]} 눈이 번쩍 빛나더니 판이 꿈쩍도 안 해요. 1분이 깎였어요.`);
    case 'keys': return val === c.answer ? solved(st, n) : wrong(st, c.fail);
    case 'stones': return val === c.answer ? solved(st, n) : wrong(st, '돌이 쑥 가라앉아 물에 빠졌어요! 물가로 돌아왔어요. 1분이 깎였어요.');
    case 'stars': return [...val].sort((a, b) => a - b).join() === DIPPER.join() ? solved(st, n) : wrong(st, '별들이 깜빡이다 흩어져요. 북두칠성이 아니에요. 1분이 깎였어요.');
    case 'jugs': return val[1] === 4 ? solved(st, n) : { ok: false, msg: val[1] ? `큰 통에 든 물이 넉 되가 아니에요.` : '큰 통이 비었어요.' };
    case 'clock': {
      const miss = DOLLS.filter(d => !seen(st, d)).length;
      if (miss) return { ok: false, msg: `인형 자리가 ${miss}곳 비어 있어요. 아직 움직이지 않아요.` };
      if (!seen(st, 93)) return { ok: false, msg: '인형은 모두 돌아왔지만 물이 없어요. 관천대에서 물을 채워야 해요.' };
      if (val === FINAL) { st.wonMs = elapsed(st, now); st.won = true; return { ok: true, win: true, out: [] }; }
      return wrong(st, '톱니가 헛돌다 멈췄어요. 때가 아닌가 봐요. 1분이 깎였어요.');
    }
  }
  return { ok: false };
}
function useHint(st, n, lv) { const id = n + ':' + lv; if (!st.hints.includes(id)) st.hints.push(id); return CARDS[n].hints[lv]; }
function stars(st, now) { const left = timeLeft(st, now) / 60000; return Math.max(1, (left >= 30 ? 5 : left >= 15 ? 4 : left >= 0 ? 3 : 2) - Math.floor(st.hints.length / 4)); }
// 초롱 힌트는 계산해서 넣어요 (누를 초롱이 한 벌뿐이에요)
for (let k = 0; k < 64; k++) { let a = [0, 0, 0, 0, 0, 0]; const p = []; for (let i = 0; i < 6; i++) if (k >> i & 1) { a = pressLamp(a, i); p.push(i + 1); }
  if (a.join() === CARDS[40].goal.join()) CARDS[40].hints[1] = `"모두 끄기"를 누른 뒤, 왼쪽에서 ${p.join(', ')}번째 초롱을 한 번씩 누르세요.`; }
if (typeof module !== 'undefined') module.exports = { LIMIT_MS, CARDS, COMBOS, DOLLS, FINAL, newState, elapsed, timeLeft, pause, resume, start, pull, combine, operate, pressLamp, jug, visible, onTable, seen, useHint, stars };

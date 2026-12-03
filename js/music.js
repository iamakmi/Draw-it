/* =====================================================================
 * DRAW IT (웹 버전) — 크리스마스 배경음악
 *  · 저작권이 끝난(공공 저작물) 캐럴 20곡을 브라우저 안에서 직접 연주합니다.
 *    (Web Audio 신시사이저 — 음악 파일을 따로 내려받지 않아 가볍고 저작권 걱정이 없어요)
 *  · 관리자가 MP3 등 음악 주소를 직접 추가할 수도 있습니다.
 *  · 설정(켜기/끄기·곡 선택·순서·반복·섞기·볼륨)은 settings.music 에 저장됩니다.
 * ===================================================================== */
(function (root) {
  'use strict';

  /* ------------------------------------------------------------------
   * 곡 데이터
   *  mel : "음:박자" 를 공백으로 구분 (R = 쉼표, 예: C4:1 E4:.5)
   *  ch  : 마디마다 화음 (한 마디에 두 개면 C-G7 처럼 하이픈으로 연결)
   *  beats: 한 마디 박자 수 / pick: 못갖춘마디(첫 박자 앞) 길이
   *  voice: bell(오르골) · soft(부드러운 플루트) / jingle: 방울 소리
   * ------------------------------------------------------------------ */
  var SONGS = [
    {
      id: 'c01', title: '징글벨', en: 'Jingle Bells', bpm: 150, beats: 4, voice: 'bell', jingle: true, rep: 2,
      mel: 'G3:1 E4:1 D4:1 C4:1 G3:3 G3:.5 G3:.5 G3:1 E4:1 D4:1 C4:1 A3:4 A3:1 F4:1 E4:1 D4:1 B3:4 G4:1 G4:1 F4:1 D4:1 E4:4 ' +
        'G3:1 E4:1 D4:1 C4:1 G3:4 G3:1 E4:1 D4:1 C4:1 A3:3 A3:1 A3:1 F4:1 E4:1 D4:1 G4:1 G4:1 G4:1 G4:1 A4:1 G4:1 F4:1 D4:1 C4:2 G4:2 ' +
        'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 ' +
        'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4',
      ch: 'C C C F Dm G7 G7 C C C C F Dm G7 Dm-G7 C-G7 C C C C F C D7 G7 C C C C F C G7 C'
    },
    {
      id: 'c02', title: '우리 모두 즐거운 성탄', en: 'We Wish You a Merry Christmas', bpm: 160, beats: 3, pick: 1, voice: 'bell', jingle: true, rep: 2,
      mel: 'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2 ' +
        'D4:1 G4:1 G4:1 G4:1 F#4:2 F#4:1 G4:1 F#4:1 E4:1 D4:2 A4:1 B4:1 A4:1 G4:1 D5:1 D4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2',
      ch: 'G C A7 D B7 Em C-D7 G G D Em-A7 D G G C-D7 G'
    },
    {
      id: 'c03', title: '덱 더 홀스', en: 'Deck the Halls', bpm: 138, beats: 4, voice: 'bell', jingle: true, rep: 2,
      mel: 'G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2 ' +
        'G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2 ' +
        'D4:1.5 E4:.5 F4:1 D4:1 E4:1.5 F4:.5 G4:1 D4:1 E4:.5 F#4:.5 G4:1 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:2 ' +
        'G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 A4:.5 A4:.5 A4:.5 A4:.5 G4:1.5 F4:.5 E4:1 D4:1 C4:2',
      ch: 'C F-C G7-C G7-C C F-C G7-C G7-C G7 C-G D7-G D7-G C F-C F-C G7-C'
    },
    {
      id: 'c04', title: '고요한 밤 거룩한 밤', en: 'Silent Night', bpm: 150, beats: 6, voice: 'soft', rep: 2,
      mel: 'G4:3 A4:1 G4:2 E4:6 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 B4:6 C5:4 C5:2 G4:6 A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 ' +
        'A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 F5:3 D5:1 B4:2 C5:6 E5:6 C5:3 G4:1 E4:2 G4:3 F4:1 D4:2 C4:12',
      ch: 'C C C C G7 G7 C C F F C C F F C C G7 G7 C C C G7 C C'
    },
    {
      id: 'c05', title: '기쁘다 구주 오셨네', en: 'Joy to the World', bpm: 112, beats: 4, voice: 'bell', rep: 2,
      mel: 'C5:2 B4:1.5 A4:.5 G4:3 F4:1 E4:2 D4:2 C4:3 G4:1 A4:3 A4:1 B4:3 B4:1 C5:3 C5:1 C5:1 B4:1 A4:1 G4:1 G4:1.5 F4:.5 E4:1 C5:1 ' +
        'C5:1 B4:1 A4:1 G4:1 G4:1.5 F4:.5 E4:1 E4:1 E4:1 E4:1 E4:1 E4:.5 F4:.5 G4:3 F4:.5 E4:.5 D4:1 D4:1 D4:1 D4:.5 E4:.5 F4:3 E4:.5 D4:.5 ' +
        'C4:1 C5:2 A4:1 G4:1.5 F4:.5 E4:1 F4:1 E4:2 D4:2 C4:4',
      ch: 'C C G7 C F G C C C C C C C G7 G7 C-F C-G7 C-G7 C'
    },
    {
      id: 'c06', title: '소나무야 소나무야', en: 'O Christmas Tree', bpm: 100, beats: 3, pick: 1, voice: 'soft', rep: 2,
      mel: 'C4:1 F4:.75 F4:.25 F4:1.5 G4:.5 A4:.75 A4:.25 A4:1.5 A4:.5 G4:.5 A4:.5 Bb4:1 E4:1 G4:1 F4:1 C4:1 ' +
        'F4:.75 F4:.25 F4:1.5 G4:.5 A4:.75 A4:.25 A4:1.5 A4:.5 G4:.5 A4:.5 Bb4:1 E4:1 G4:1 F4:1 C5:1 ' +
        'C5:.5 A4:.5 D5:1.5 C5:.5 C5:.5 Bb4:.5 Bb4:1.5 Bb4:.5 Bb4:.5 G4:.5 C5:1.5 Bb4:.5 Bb4:.5 A4:.5 A4:1 C4:1 ' +
        'F4:.75 F4:.25 F4:1.5 G4:.5 A4:.75 A4:.25 A4:1.5 A4:.5 G4:.5 A4:.5 Bb4:1 E4:1 G4:1 F4:2',
      ch: 'F F C7 C7-F F F C7 C7-F F C7 C7 F F F C7 C7-F'
    },
    {
      id: 'c07', title: '천사 찬송하기를', en: 'Hark! The Herald Angels Sing', bpm: 116, beats: 4, voice: 'bell', rep: 1,
      mel: 'C4:1 F4:1 F4:1.5 E4:.5 F4:1 A4:1 A4:1 G4:1 C5:1 C5:1 C5:1.5 Bb4:.5 A4:1 G4:1 A4:2 ' +
        'C4:1 F4:1 F4:1.5 E4:.5 F4:1 A4:1 A4:1 G4:1 C5:1 G4:1 G4:1.5 E4:.5 E4:1 D4:1 C4:2 ' +
        'C5:1 C5:1 C5:1 F4:1 Bb4:1 A4:1 A4:1 G4:1 C5:1 C5:1 C5:1 F4:1 Bb4:1 A4:1 A4:1 G4:1 ' +
        'D5:1.5 D5:.5 D5:1 C5:1 Bb4:1 A4:1 Bb4:2 G4:1 A4:.5 Bb4:.5 C5:1.5 F4:.5 F4:1 G4:1 A4:2 ' +
        'D5:1.5 D5:.5 D5:1 C5:1 Bb4:1 A4:1 Bb4:2 G4:1 A4:.5 Bb4:.5 C5:1.5 F4:.5 F4:1 G4:1 F4:2',
      ch: 'F F-C7 F C7-F F F-C7 C G7-C F C7 F C7 Bb Gm F C7-F Bb Gm F C7-F'
    },
    {
      id: 'c08', title: '저 들 밖에 한밤중에', en: 'The First Noel', bpm: 126, beats: 3, pick: 1, voice: 'soft', rep: 1,
      mel: 'F#4:.5 E4:.5 D4:1.5 E4:.5 F#4:.5 G4:.5 A4:2 B4:.5 C#5:.5 D5:1 C#5:1 B4:1 A4:2 B4:.5 C#5:.5 D5:1 C#5:1 B4:1 A4:1 B4:1 C#5:1 D5:1 A4:1 G4:1 F#4:2 F#4:.5 E4:.5 ' +
        'D4:1.5 E4:.5 F#4:.5 G4:.5 A4:2 B4:.5 C#5:.5 D5:1 C#5:1 B4:1 A4:2 B4:.5 C#5:.5 D5:1 C#5:1 B4:1 A4:1 B4:1 C#5:1 D5:1 A4:1 G4:1 F#4:2 F#4:.5 E4:.5 ' +
        'D4:1.5 E4:.5 F#4:.5 G4:.5 A4:2 D5:.5 C#5:.5 B4:2 B4:1 A4:3 D5:1 C#5:1 B4:1 A4:1 B4:1 C#5:1 D5:1 A4:1 G4:1 F#4:2',
      ch: 'D D G D G D-A G-A D D D G D G D-A G-A D D D G D G D-A G-A D'
    },
    {
      id: 'c09', title: '참 반가운 신도여', en: 'O Come, All Ye Faithful', bpm: 112, beats: 4, pick: 1, voice: 'soft', rep: 1,
      mel: 'G4:1 G4:2 D4:1 G4:1 A4:2 D4:2 B4:1 A4:1 B4:1 C5:1 B4:2 A4:1 G4:1 G4:2 F#4:1 E4:1 F#4:1 G4:1 A4:1 B4:1 F#4:2 E4:1.5 D4:.5 D4:4 ' +
        'D5:2 C5:1 B4:1 C5:2 B4:2 A4:1 B4:1 G4:1 A4:1 F#4:1.5 E4:.5 D4:1 G4:1 ' +
        'G4:1 F#4:1 G4:1 A4:1 G4:2 D4:1 B4:1 B4:1 A4:1 B4:1 C5:1 B4:2 A4:1 B4:1 C5:1 B4:1 A4:1 G4:1 F#4:2 G4:1 C5:1 B4:2 A4:1.5 G4:.5 G4:3',
      ch: 'G D G D Em D A7 D G C-G D D G G G-C G-D C D-C G-D G'
    },
    {
      id: 'c10', title: '천사들의 노래가', en: 'Angels We Have Heard on High', bpm: 120, beats: 4, voice: 'bell', rep: 1,
      mel: 'B4:1 B4:1 B4:1 D5:1 D5:1.5 C5:.5 B4:2 B4:1 A4:1 B4:1 D5:1 B4:1.5 A4:.5 G4:2 ' +
        'B4:1 B4:1 B4:1 D5:1 D5:1.5 C5:.5 B4:2 B4:1 A4:1 B4:1 D5:1 B4:1.5 A4:.5 G4:2 ' +
        'D5:2 B4:.5 C5:.5 D5:.5 B4:.5 C5:2 A4:.5 B4:.5 C5:.5 A4:.5 B4:2 G4:.5 A4:.5 B4:.5 G4:.5 A4:1.5 D4:.5 D4:2 G4:1 A4:1 B4:1 C5:1 B4:2 A4:2 ' +
        'D5:2 B4:.5 C5:.5 D5:.5 B4:.5 C5:2 A4:.5 B4:.5 C5:.5 A4:.5 B4:2 G4:.5 A4:.5 B4:.5 G4:.5 A4:1.5 D4:.5 D4:2 G4:1 A4:1 B4:1 C5:1 B4:2 A4:2 G4:4',
      ch: 'G G G-D D-G G G G-D D-G G Am G D G-C G-D G Am G D G-C G-D G'
    },
    {
      id: 'c11', title: '반짝반짝 작은 별', en: 'Twinkle, Twinkle, Little Star', bpm: 108, beats: 4, voice: 'bell', jingle: true, rep: 2,
      mel: 'C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 ' +
        'G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2',
      ch: 'C F-C F-C G7-C C-F C-G7 C-F C-G7 C F-C F-C G7-C'
    },
    {
      id: 'c12', title: '환희의 송가', en: 'Ode to Joy (Beethoven)', bpm: 116, beats: 4, voice: 'bell', rep: 2,
      mel: 'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2 ' +
        'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:.5 C4:2 ' +
        'D4:1 D4:1 E4:1 C4:1 D4:1 E4:.5 F4:.5 E4:1 C4:1 D4:1 E4:.5 F4:.5 E4:1 D4:1 C4:1 D4:1 G3:2 ' +
        'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:.5 C4:2',
      ch: 'C G7 C G7 C G7 C G7-C G7 C G7 C-G C G7 C G7-C'
    },
    {
      id: 'c13', title: '그 어린 주 예수', en: 'Away in a Manger', bpm: 104, beats: 3, pick: 1, voice: 'soft', rep: 2,
      mel: 'G3:1 C4:1 C4:1 D4:.5 E4:.5 C4:1 C4:1 E4:.5 F4:.5 G4:1 G4:1 A4:1 F4:2 D4:.5 E4:.5 F4:1 F4:1 G4:1 E4:1 E4:1 C4:.5 E4:.5 D4:1 A3:1 C4:1 B3:2 G3:1 ' +
        'C4:1 C4:1 D4:.5 E4:.5 C4:1 C4:1 E4:.5 F4:.5 G4:1 G4:1 A4:1 F4:2 D4:.5 E4:.5 F4:1 F4:1 G4:1 E4:1 C4:1 E4:1 D4:1 B3:1 D4:1 C4:2',
      ch: 'C C C-F Dm F C D7 G7 C C C-F Dm F C G7 C'
    },
    {
      id: 'c14', title: '동방박사 세 사람', en: 'We Three Kings', bpm: 160, beats: 6, voice: 'soft', rep: 3,
      mel: 'B4:2 A4:1 G4:2 E4:1 F#4:1 G4:1 F#4:1 E4:3 B4:2 A4:1 G4:2 E4:1 F#4:1 G4:1 F#4:1 E4:3 ' +
        'G4:2 G4:1 A4:2 A4:1 B4:2 B4:1 D5:1 C5:1 B4:1 A4:1 B4:1 A4:1 G4:2 F#4:1 E4:6',
      ch: 'Em B7-Em Em B7-Em G-D G D-B7 Em'
    },
    {
      id: 'c15', title: '착한 왕 웬체슬라스', en: 'Good King Wenceslas', bpm: 120, beats: 4, voice: 'bell', jingle: true, rep: 2,
      mel: 'G4:1 G4:1 G4:1 A4:1 G4:1 G4:1 D4:2 E4:1 D4:1 E4:1 F#4:1 G4:2 G4:2 ' +
        'G4:1 G4:1 G4:1 A4:1 G4:1 G4:1 D4:2 E4:1 D4:1 E4:1 F#4:1 G4:2 G4:2 ' +
        'D5:1 C5:1 B4:1 A4:1 B4:1 A4:1 G4:2 E4:1 D4:1 E4:1 F#4:1 G4:2 G4:2 ' +
        'D4:1 D4:1 E4:1 F#4:1 G4:1 G4:1 A4:2 D5:1 C5:1 B4:1 A4:1 G4:2 C5:2 G4:4',
      ch: 'G G C-D G G G C-D G G D-G C-D G G C-D G-D Em-C G'
    },
    {
      id: 'c16', title: '종소리 캐럴', en: 'Carol of the Bells (Leontovych)', bpm: 168, beats: 3, voice: 'bell', rep: 1,
      mel: 'Bb4:1 A4:.5 Bb4:.5 G4:1 Bb4:1 A4:.5 Bb4:.5 G4:1 Bb4:1 A4:.5 Bb4:.5 G4:1 Bb4:1 A4:.5 Bb4:.5 G4:1 ' +
        'Bb4:1 A4:.5 Bb4:.5 G4:1 Bb4:1 A4:.5 Bb4:.5 G4:1 Bb4:1 A4:.5 Bb4:.5 G4:1 Bb4:1 A4:.5 Bb4:.5 G4:1 ' +
        'D5:1 C5:.5 D5:.5 Bb4:1 D5:1 C5:.5 D5:.5 Bb4:1 D5:1 C5:.5 D5:.5 Bb4:1 D5:1 C5:.5 D5:.5 Bb4:1 ' +
        'G5:1 F5:.5 G5:.5 D5:1 G5:1 F5:.5 G5:.5 D5:1 G5:1 F5:.5 G5:.5 D5:1 G5:1 F5:.5 G5:.5 D5:1 ' +
        'Bb4:1 A4:.5 Bb4:.5 G4:1 Bb4:1 A4:.5 Bb4:.5 G4:1 Bb4:1 A4:.5 Bb4:.5 G4:1 Bb4:1 A4:.5 Bb4:.5 G4:1 G4:3',
      ch: 'Gm Gm Gm Gm Gm F Eb D Gm Gm Gm Gm Gm F Eb D Gm Gm Gm Gm Gm'
    },
    {
      id: 'c17', title: '그린슬리브스 (이 아기 누구신가)', en: 'What Child Is This (Greensleeves)', bpm: 132, beats: 3, pick: 1, voice: 'soft', rep: 1,
      mel: 'A4:1 C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:2 A4:1 A4:1.5 G#4:.5 A4:1 B4:2 G#4:1 E4:2 A4:1 ' +
        'C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:1.5 B4:.5 A4:1 G#4:1.5 F#4:.5 G#4:1 A4:3 ' +
        'G5:3 G5:1.5 F#5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:2 A4:1 A4:1.5 G#4:.5 A4:1 B4:2 G#4:1 E4:3 ' +
        'G5:3 G5:1.5 F#5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:1.5 B4:.5 A4:1 G#4:1.5 F#4:.5 G#4:1 A4:2',
      ch: 'Am C G Em Am E E E Am C G Em F E Am C C G Em Am E E E C C G Em F E Am'
    },
    {
      id: 'c18', title: '캐논 (파헬벨)', en: 'Canon in D (Pachelbel)', bpm: 72, beats: 4, voice: 'soft', rep: 1,
      mel: 'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 ' +
        'D4:1 F#4:1 A4:1 G4:1 F#4:1 D4:1 F#4:1 E4:1 D4:1 B3:1 D4:1 A4:1 G4:1 B4:1 A4:1 G4:1 ' +
        'A5:1 F#5:.5 G5:.5 A5:1 F#5:.5 G5:.5 A5:.5 A4:.5 B4:.5 C#5:.5 D5:.5 E5:.5 F#5:.5 G5:.5 ' +
        'F#5:1 D5:.5 E5:.5 F#5:1 F#4:.5 G4:.5 A4:.5 B4:.5 A4:.5 G4:.5 A4:.5 F#4:.5 G4:.5 A4:.5 ' +
        'G4:1 B4:.5 A4:.5 G4:1 F#4:.5 E4:.5 F#4:.5 E4:.5 D4:.5 E4:.5 F#4:.5 G4:.5 A4:.5 B4:.5 ' +
        'G4:1 B4:.5 A4:.5 B4:1 C#5:.5 D5:.5 A4:.5 B4:.5 C#5:.5 D5:.5 E5:.5 F#5:.5 G5:.5 A5:.5 ' +
        'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5:4',
      ch: 'D-A Bm-F#m G-D G-A D-A Bm-F#m G-D G-A D-A Bm-F#m G-D G-A D-A Bm-F#m G-D G-A D-A Bm-F#m G-D G-A D'
    },
    {
      id: 'c19', title: '석별의 정 (올드 랭 사인)', en: 'Auld Lang Syne', bpm: 96, beats: 4, pick: 1, voice: 'soft', rep: 1,
      mel: 'C4:1 F4:1.5 F4:.5 F4:1 A4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 F4:.5 A4:1 C5:1 D5:3 D5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 D4:.5 D4:1 C4:1 F4:3 D5:1 ' +
        'C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 D5:1 C5:1.5 A4:.5 A4:1 C5:1 D5:3 F5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 D4:.5 D4:1 C4:1 F4:3',
      ch: 'F C7 F Bb F C7 Bb-C7 F F C7 F Bb F C7 Bb-C7 F'
    },
    {
      id: 'c20', title: '브람스 자장가 (겨울밤)', en: 'Lullaby (Brahms)', bpm: 96, beats: 3, pick: 1, voice: 'bell', rep: 2,
      mel: 'E4:.5 E4:.5 G4:2 E4:.5 E4:.5 G4:2 E4:.5 G4:.5 C5:1 B4:1.5 A4:.5 A4:1 G4:1 D4:.5 E4:.5 F4:1 D4:1 D4:.5 E4:.5 F4:2 D4:.5 F4:.5 B4:.5 A4:.5 G4:1 B4:1 C5:2 C4:.5 C4:.5 ' +
        'C5:2 A4:.5 F4:.5 G4:2 E4:.5 C4:.5 F4:1 G4:1 A4:1 G4:2 C4:.5 C4:.5 C5:2 A4:.5 F4:.5 G4:2 E4:.5 C4:.5 F4:1 E4:1 D4:1 C4:2',
      ch: 'C C C G7 G7 G7 G7 C F C F-G7 C F C G7 C'
    }
  ];

  /* ------------------------------------------------------------------ 기본 설정 */
  var DEFAULTS = {
    on: true,          // 음악 사용
    autoplay: true,    // 미디어월이 열리면 자동 재생
    volume: 60,        // 0~100
    repeat: 'all',     // all(전체 반복) · one(한 곡 반복) · off(한 번만)
    shuffle: false,    // 섞어 듣기
    gap: 2,            // 곡 사이 쉬는 시간(초)
    order: [],         // 곡 순서 (id 목록) — 비어 있으면 기본 순서
    off: [],           // 끈 곡 id 목록
    custom: []         // 직접 추가한 곡 [{id, t(제목), u(주소)}]
  };
  var MAX_CUSTOM = 8;

  function norm(m) {
    var o = Object.assign({}, DEFAULTS, m || {});
    o.volume = Math.max(0, Math.min(100, Number(o.volume)));
    if (isNaN(o.volume)) o.volume = DEFAULTS.volume;
    o.gap = Math.max(0, Math.min(10, Number(o.gap) || 0));
    if (['all', 'one', 'off'].indexOf(o.repeat) < 0) o.repeat = 'all';
    o.order = Array.isArray(o.order) ? o.order.slice() : [];
    o.off = Array.isArray(o.off) ? o.off.slice() : [];
    o.custom = (Array.isArray(o.custom) ? o.custom : []).filter(function (c) {
      return c && c.id && c.u;
    }).slice(0, MAX_CUSTOM);
    return o;
  }

  /* 내장곡 + 직접 추가한 곡을 저장된 순서대로 나열 */
  function allTracks(m) {
    m = norm(m);
    var map = {};
    var list = [];
    SONGS.forEach(function (s) { map[s.id] = { id: s.id, title: s.title, en: s.en, kind: 'synth', song: s }; });
    m.custom.forEach(function (c) { map[c.id] = { id: c.id, title: c.t || '내 음악', en: c.u, kind: 'url', url: c.u }; });
    m.order.forEach(function (id) { if (map[id]) { list.push(map[id]); delete map[id]; } });
    SONGS.forEach(function (s) { if (map[s.id]) { list.push(map[s.id]); delete map[s.id]; } });
    m.custom.forEach(function (c) { if (map[c.id]) { list.push(map[c.id]); delete map[c.id]; } });
    list.forEach(function (t) { t.on = m.off.indexOf(t.id) < 0; });
    return list;
  }

  /* ------------------------------------------------------------------ 악보 해석 */
  var SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function midiOf(name) {
    var m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
    if (!m) return null;
    var n = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return 12 * (Number(m[3]) + 1) + n;
  }
  function freq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  function parseMel(str) {
    var t = 0;
    var out = [];
    str.trim().split(/\s+/).forEach(function (tok) {
      if (!tok || tok === '|') return;
      var p = tok.split(':');
      var d = Number(p[1]) || 1;
      if (p[0] !== 'R') {
        var midi = midiOf(p[0]);
        if (midi != null) out.push({ t: t, d: d, m: midi });
      }
      t += d;
    });
    return { notes: out, len: t };
  }

  var QUAL = { '': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10] };
  function parseChord(name) {
    var m = /^([A-G])(#|b)?(m7|m|7)?$/.exec(name);
    if (!m) return null;
    var root = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return { root: root, iv: QUAL[m[3] || ''] };
  }

  function songLength(s) {
    var mel = s._mel || (s._mel = parseMel(s.mel));
    var spb = 60 / s.bpm;
    return mel.len * spb * (s.rep || 1);
  }

  /* ------------------------------------------------------------------ 연주 엔진 */
  function Player(opts) {
    opts = opts || {};
    this.settings = norm(opts.settings);
    this.onChange = opts.onChange || function () {};
    this.ctx = null;
    this.master = null;
    this.bus = null;
    this.audio = null;          // 직접 추가한 곡 재생용 <audio>
    this.current = null;        // 지금 곡 id
    this.playing = false;
    this.endAt = 0;
    this.gapTimer = null;
    this.watch = null;
    this.history = [];
  }

  Player.prototype.ensureCtx = function () {
    if (this.ctx) return this.ctx;
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    var ctx = this.ctx = new AC();
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 3;
    comp.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.gain.value = this.vol();
    this.master.connect(comp);

    // 따뜻한 울림(리버브) — 잡음으로 만든 잔향
    var len = Math.floor(ctx.sampleRate * 2.4);
    var ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var data = ir.getChannelData(ch);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    this.verb = ctx.createConvolver();
    this.verb.buffer = ir;
    var wet = ctx.createGain();
    wet.gain.value = 0.32;
    this.verb.connect(wet);
    wet.connect(this.master);

    // 방울 소리용 잡음
    var nlen = Math.floor(ctx.sampleRate * 0.4);
    this.noise = ctx.createBuffer(1, nlen, ctx.sampleRate);
    var nd = this.noise.getChannelData(0);
    for (var k = 0; k < nlen; k++) nd[k] = Math.random() * 2 - 1;
    return ctx;
  };

  Player.prototype.vol = function () {
    var v = this.settings.volume / 100;
    return v * v * 0.9;
  };

  Player.prototype.setSettings = function (m) {
    var prevOn = this.settings.on;
    this.settings = norm(m);
    if (this.master) this.master.gain.setTargetAtTime(this.vol(), this.ctx.currentTime, 0.05);
    if (this.audio) this.audio.volume = Math.min(1, this.settings.volume / 100);
    if (prevOn && !this.settings.on) this.stop();
    else if (this.current && !this.isEnabled(this.current) && this.playing) this.next();
    this.emit();
  };

  Player.prototype.isEnabled = function (id) {
    return allTracks(this.settings).some(function (t) { return t.id === id && t.on; });
  };

  Player.prototype.enabled = function () {
    return allTracks(this.settings).filter(function (t) { return t.on; });
  };

  Player.prototype.emit = function () {
    var t = this.trackInfo(this.current);
    this.onChange({ playing: this.playing, id: this.current, title: t ? t.title : '' });
  };

  Player.prototype.trackInfo = function (id) {
    if (!id) return null;
    var list = allTracks(this.settings);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  };

  /* 브라우저 자동재생 제한 해제 (사용자 터치 뒤에 불러 주세요) */
  Player.prototype.unlock = function () {
    var ctx = this.ensureCtx();
    if (ctx && ctx.state === 'suspended') return ctx.resume();
    return Promise.resolve();
  };

  Player.prototype.isLocked = function () {
    var ctx = this.ensureCtx();
    return !ctx || ctx.state !== 'running';
  };

  Player.prototype.clearSound = function () {
    clearTimeout(this.gapTimer);
    clearInterval(this.watch);
    if (this.bus) {
      var b = this.bus;
      try {
        b.gain.cancelScheduledValues(this.ctx.currentTime);
        b.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      } catch (e) { /* ignore */ }
      setTimeout(function () { try { b.disconnect(); } catch (e) { /* ignore */ } }, 600);
      this.bus = null;
    }
    if (this.audio) {
      try { this.audio.pause(); } catch (e) { /* ignore */ }
      this.audio.removeAttribute('src');
      try { this.audio.load(); } catch (e) { /* ignore */ }
      this.audio = null;
    }
  };

  Player.prototype.stop = function () {
    this.clearSound();
    this.playing = false;
    this.emit();
  };

  Player.prototype.play = function (id) {
    if (!this.settings.on) return;
    var list = this.enabled();
    if (!list.length) { this.stop(); return; }
    if (!id || !this.trackInfo(id)) {
      // 일시정지 중이면 이어서
      if (!id && this.current && !this.playing && this.ctx && this.ctx.state === 'suspended' && this.bus) {
        this.resume();
        return;
      }
      id = this.current && this.isEnabled(this.current) ? this.current : (this.settings.shuffle ? this.pickRandom() : list[0].id);
    }
    this.clearSound();
    var t = this.trackInfo(id);
    if (!t) return;
    this.current = id;
    this.playing = true;
    this.history.push(id);
    if (this.history.length > 40) this.history.shift();
    if (t.kind === 'url') this.playUrl(t);
    else this.playSynth(t.song);
    this.emit();
  };

  Player.prototype.pause = function () {
    if (!this.playing) return;
    this.playing = false;
    if (this.audio) this.audio.pause();
    else if (this.ctx) this.ctx.suspend();
    clearTimeout(this.gapTimer);
    this.emit();
  };

  Player.prototype.resume = function () {
    if (!this.settings.on) return;
    if (this.audio) { this.playing = true; this.audio.play().catch(function () {}); this.emit(); return; }
    if (this.ctx && this.bus) { this.playing = true; this.ctx.resume(); this.emit(); return; }
    this.play();
  };

  Player.prototype.toggle = function () {
    if (this.playing) this.pause();
    else if (this.current && (this.audio || this.bus)) this.resume();
    else this.play();
  };

  Player.prototype.pickRandom = function () {
    var list = this.enabled();
    if (list.length <= 1) return list.length ? list[0].id : null;
    var recent = this.history.slice(-Math.min(list.length - 1, 6));
    var pool = list.filter(function (t) { return recent.indexOf(t.id) < 0; });
    if (!pool.length) pool = list;
    return pool[Math.floor(Math.random() * pool.length)].id;
  };

  Player.prototype.neighbor = function (dir) {
    var list = this.enabled();
    if (!list.length) return null;
    if (this.settings.shuffle && dir > 0) return this.pickRandom();
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].id === this.current) idx = i;
    var n = idx + dir;
    if (n >= list.length) return this.settings.repeat === 'off' ? null : list[0].id;
    if (n < 0) n = list.length - 1;
    return list[n].id;
  };

  Player.prototype.next = function () {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    var id = this.neighbor(1);
    if (!id) id = (this.enabled()[0] || {}).id;
    if (id) this.play(id);
  };

  Player.prototype.prev = function () {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    var id = this.neighbor(-1);
    if (id) this.play(id);
  };

  /* 한 곡이 끝났을 때 — 반복 방식에 따라 다음 곡 */
  Player.prototype.onEnded = function () {
    var self = this;
    clearInterval(this.watch);
    var rep = this.settings.repeat;
    var nextId = rep === 'one' ? this.current : this.neighbor(1);
    if (!nextId) { this.stop(); return; }
    clearTimeout(this.gapTimer);
    this.gapTimer = setTimeout(function () {
      if (self.playing) self.play(nextId);
    }, this.settings.gap * 1000);
  };

  Player.prototype.playUrl = function (t) {
    var self = this;
    var a = new Audio();
    a.preload = 'auto';
    a.src = t.url;
    a.volume = Math.min(1, this.settings.volume / 100);
    a.addEventListener('ended', function () { if (self.audio === a) self.onEnded(); });
    a.addEventListener('error', function () {
      if (self.audio !== a) return;
      self.audio = null;
      // 재생할 수 없는 주소는 건너뜁니다
      setTimeout(function () { if (self.playing) self.next(); }, 800);
    });
    this.audio = a;
    a.play().catch(function () { /* 자동재생 제한 — 터치 후 다시 */ });
  };

  Player.prototype.playSynth = function (s) {
    var ctx = this.ensureCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    var self = this;
    var bus = this.bus = ctx.createGain();
    bus.gain.value = 1;
    bus.connect(this.master);
    bus.connect(this.verb);

    var mel = s._mel || (s._mel = parseMel(s.mel));
    var chords = s.ch.trim().split(/\s+/);
    var spb = 60 / s.bpm;
    var beats = s.beats || 4;
    var pick = s.pick || 0;
    var rep = s.rep || 1;
    var start = ctx.currentTime + 0.15;
    var lead = s.voice === 'soft' ? 'soft' : 'bell';

    for (var r = 0; r < rep; r++) {
      var off = start + r * mel.len * spb;
      mel.notes.forEach(function (n) {
        self.note(bus, freq(n.m), off + n.t * spb, n.d * spb, lead);
      });
      // 반주: 마디마다 화음(패드) + 베이스
      var barLen = beats * spb;
      var bars = Math.ceil((mel.len - pick) / beats - 0.01);
      for (var b = 0; b < bars && b < chords.length; b++) {
        var parts = chords[b].split('-');
        var segLen = barLen / parts.length;
        for (var p = 0; p < parts.length; p++) {
          var c = parseChord(parts[p]);
          if (!c) continue;
          var at = off + (pick + b * beats) * spb + p * segLen;
          self.pad(bus, c, at, segLen);
          self.bass(bus, c.root, at, segLen, beats, parts.length);
        }
        if (s.jingle) {
          for (var j = 0; j < beats; j++) self.jingle(bus, off + (pick + b * beats + j) * spb, j % 2 === 0 ? 1 : 0.6);
        }
      }
    }
    this.endAt = start + mel.len * spb * rep + 1.2;
    this.watch = setInterval(function () {
      if (self.bus !== bus) { clearInterval(self.watch); return; }
      if (ctx.state === 'running' && ctx.currentTime >= self.endAt) self.onEnded();
    }, 250);
  };

  /* 멜로디 — bell: 오르골 같은 맑은 소리 / soft: 부드러운 플루트 소리 */
  Player.prototype.note = function (bus, f, at, dur, kind) {
    var ctx = this.ctx;
    var g = ctx.createGain();
    g.connect(bus);
    if (kind === 'bell') {
      var o1 = ctx.createOscillator();
      var o2 = ctx.createOscillator();
      var g2 = ctx.createGain();
      o1.type = 'sine';
      o2.type = 'sine';
      o1.frequency.value = f;
      o2.frequency.value = f * 3.01;
      g2.gain.value = 0.18;
      o1.connect(g);
      o2.connect(g2);
      g2.connect(g);
      var tail = Math.min(2.2, Math.max(0.6, dur * 1.6));
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.26, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, at + tail);
      o1.start(at); o2.start(at);
      o1.stop(at + tail + 0.05); o2.stop(at + tail + 0.05);
    } else {
      var o = ctx.createOscillator();
      var lp = ctx.createBiquadFilter();
      o.type = 'triangle';
      o.frequency.value = f;
      lp.type = 'lowpass';
      lp.frequency.value = 2600;
      o.connect(lp);
      lp.connect(g);
      var end = at + Math.max(0.12, dur * 0.94);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.2, at + 0.05);
      g.gain.setTargetAtTime(0.14, at + 0.05, 0.25);
      g.gain.setTargetAtTime(0.0001, end, 0.12);
      o.start(at);
      o.stop(end + 0.6);
    }
  };

  /* 화음 패드 (은은한 배경) */
  Player.prototype.pad = function (bus, c, at, len) {
    var ctx = this.ctx;
    var g = ctx.createGain();
    g.connect(bus);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.045, at + Math.min(0.25, len * 0.3));
    g.gain.setTargetAtTime(0.0001, at + len * 0.92, 0.15);
    c.iv.slice(0, 3).forEach(function (iv) {
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq(55 + (((c.root + iv) % 12) - 7 + 12) % 12);
      o.connect(g);
      o.start(at);
      o.stop(at + len + 0.8);
    });
  };

  /* 베이스 (마디 첫 박 근음 + 가운데 5음) */
  Player.prototype.bass = function (bus, root, at, len, beats, parts) {
    var ctx = this.ctx;
    var base = 36 + root + (root > 7 ? -12 : 0) + 12; // C3 근처
    var hits = [{ t: 0, m: base }];
    if (parts === 1 && beats >= 3) hits.push({ t: len * (beats === 3 ? 2 / 3 : 0.5), m: base + 7 });
    hits.forEach(function (h) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = freq(h.m - 12);
      o.connect(g);
      g.connect(bus);
      var t0 = at + h.t;
      var d = Math.min(0.9, len * 0.45);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
      o.start(t0);
      o.stop(t0 + d + 0.05);
    });
  };

  /* 썰매 방울 소리 */
  Player.prototype.jingle = function (bus, at, amt) {
    var ctx = this.ctx;
    var src = ctx.createBufferSource();
    src.buffer = this.noise;
    var hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 7800;
    hp.Q.value = 1.2;
    var g = ctx.createGain();
    src.connect(hp);
    hp.connect(g);
    g.connect(bus);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.07 * amt, at + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, at + 0.22);
    src.start(at);
    src.stop(at + 0.3);
  };

  function fmtTime(sec) {
    sec = Math.round(sec);
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }

  root.DrawItMusic = {
    SONGS: SONGS,
    DEFAULTS: DEFAULTS,
    MAX_CUSTOM: MAX_CUSTOM,
    norm: norm,
    allTracks: allTracks,
    songLength: songLength,
    fmtTime: fmtTime,
    Player: Player
  };
})(window);

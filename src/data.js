// Every fact here comes from versatilitystudios.square.site (current), its Square booking page,
// or versatilitystudios.ca (older site: prices, deals, FAQ wording, reviews, hiring note).
export const BOOK = 'https://book.squareup.com/appointments/ulzzd5xtcvv1fm/location/L7P775KN0MCSW/services'
export const PHONE = '+12896719461'
export const PHONE_LABEL = '(289) 671-9461'
export const EMAIL = 'studiosversatility@gmail.com'
export const IG = 'https://www.instagram.com/vrstlystudio/'
export const MAPS = 'https://www.google.com/maps/dir/?api=1&destination=88+Centre+Street+North+Oshawa+ON+L1G+4B6'
export const MAP_EMBED = 'https://www.google.com/maps?q=88+Centre+St+N,+Oshawa,+ON+L1G+4B6&z=16&output=embed'
export const OPEN = 10
export const CLOSE = 20
// Google review link from the Business Profile ("Ask for reviews").
export const REVIEW_LINK = 'https://g.page/r/CbXLJPuJrL83EBM/review'
export const book = (id) => (id ? `${BOOK}/${id}` : BOOK)

// Roster and photos from the Square staff page. Booking IDs from the Square booking menu.
export const STAFF = [
  { name: 'Dallaz', role: 'barber', photo: 'img/staff/dallaz.jpg', from: '25 min', good: ['cut'], links: [['Book Dallaz', '3IYDMIXA7WLUBWW3JCZ2G6Y6']] },
  { name: 'Morenadoeshair', role: 'braider', photo: 'img/staff/morenadoeshair.jpg', from: '1 hr', good: ['braids', 'women'], links: [['Locs and braids', 'QS2IOOXPRIJBSWEVCJYHJ2CP'], ['Women’s services', 'D2ANCQYMKTYVD5YGZJX4DFL3']], note: 'Price depends on length, style and amount of hair. Deposits are non-refundable.' },
  { name: 'Clemz', handle: 'CutByClemz', role: 'barber', photo: 'img/staff/clemz.jpg', from: '25 min', good: ['cut'], links: [['Book Clemz', '35X3FHJFKPHRQVEWEBA67FS5']] },
  { name: 'AJ', role: 'barber', photo: 'img/staff/aj.jpg', from: '30 min', good: ['cut'], links: [['Book AJ', 'SENPSG4TNDFRUPTUNOF2CY54']] },
  { name: 'Whysoblendy', role: 'barber', photo: 'img/staff/whysoblendy.jpg', from: '30 min', good: ['cut'], links: [['Book Whysoblendy', 'YHP6QUNU43MQ3IDKFT4CL5QB']] },
  { name: 'GoodeTrimz', handle: 'JJ', role: 'barber', photo: 'img/staff/goodetrimz.jpg', from: '20 min', good: ['cut'], links: [['Book JJ', 'YOUAXNLGCGVHKNHJM3DSJZZ6']], note: 'Want an add-on? Note it when you book.' },
  { name: 'CutbyJa', role: 'barber', photo: 'img/staff/cutbyja.jpg', from: '30 min', good: ['cut'], links: [['Book CutbyJa', 'H6G7W5F2FOVMRMA5TGIC2ZDT']] },
  { name: 'JD1Cutz', handle: 'JD', role: 'barber', photo: 'img/staff/jd1cutz.jpg', from: '25 min', good: ['cut'], links: [['Book JD', 'GMUOXTQ4ZBVZEBR542TRF5FE']] },
  { name: 'KSZBlendz', handle: 'KSZ', role: 'barber', photo: 'img/staff/kszblendz.jpg', from: '25 min', good: ['cut'], links: [['Book KSZ', 'MV75DYZP5CI4GCOSRZZ4OS52']] },
  { name: 'Aliya', role: 'braider', photo: 'img/staff/aliya.jpg', from: '1 hr', good: ['braids', 'women'], links: [['Women’s services', 'JSULEFAMO3ZNXAB66YQJAXWT'], ['Men’s services', 'O7WZYTF443KPQI4PHOMFJMYJ']] },
  { name: 'Rhodidit', role: 'braider', photo: 'img/staff/rhodidit.jpg', from: '30 min', good: ['cut', 'braids', 'women'], links: [['Men’s services', 'HTLTBURCTYZGVQCQQU7U4DT2'], ['Women’s service · 5 hr · $180', 'X5XTHUCDIO3RQ57D5DJIRQUV']] },
  { name: 'Aaliyah Morin', role: 'nails', photo: 'img/staff/aaliyah.jpg', good: ['nails'], links: [] },
]
export const ROLE = { barber: 'Barber', braider: 'Braider', nails: 'Nail technician' }

export const NEEDS = [
  ['cut', 'A haircut', 'Cuts, fades, beards'],
  ['braids', 'Braids or locs', 'Retwists, stitch braids, Fulani'],
  ['women', 'Women’s services', 'Women-specific menus'],
  ['nails', 'Nails', 'Nail technician'],
  ['consult', 'Not sure yet', '$20 consultation'],
]

// Starting prices from versatilitystudios.ca. Facial and consult wording from Square.
export const MENU = {
  Haircuts: [['Haircut', '40 to 60 min', 30], ['Haircut + Beard', '40 to 60 min', 35], ['Kids Haircut', '40 min', 30], ['Teen Tuesday', '40 to 60 min', 25, 'deal'], ['College Wednesday', '40 to 45 min', 30, 'deal'], ['Presidential (VIP)', '80 min', 90], ['Facial: hot towel massage and exfoliation', '15 min', 20]],
  'Add-ons': [['Blow Dry', '10 min', 10], ['Wash', '15 min', 20], ['Blow Dry + Wash', '25 min', 25], ['Detox', '30 min', 50], ['Wash, Deep Condition and Detangle', '90 min', 45]],
  Locs: [['Crochet Maintenance (1 to 20 locs)', '30 min', 25], ['Crochet Maintenance (20+ locs)', '60 min', 50], ['Curl Revamp', '60 min', 65], ['Retwist with Style', '1 hr 45 min', 120], ['Retwist with Wash', '1 hr 45 min', 135], ['Retwist + Wash + Style', '2 hr', 150], ['VIP Retwist Package', '3 hr 30 min', 250], ['Starter Locs (Medium or Large)', '2 hr 30 min', 140], ['Starter Locs (Small)', '3 hr', 160]],
  Braids: [['4 Stitch Braids', '60 min', 60], ['6 Stitch Braids', '80 min', 75], ['6+ Stitch Braids', '2 hr', 100], ['Twists or Single Braids', '2 hr 30 min', 95], ['Barrel Twists (4)', '2 hr', 90], ['Barrel Twists (6)', '2 hr', 100], ['Fulani (Men)', '2 hr', 100], ['Fulani (Women, natural hair)', '90 min', 80], ['Fulani Quick Weave (Women)', '90 min', 120]],
  Consults: [['In-Person Consultation', '30 min', 20, null, 'D4DDWF5Z34SUMQBMKWTQIE73'], ['FaceTime Consultation (out of town)', '30 min', 20, null, '6SY2FAUVOLOI4QYW5CTRWTUR']],
}
export const CAT_NEED = { Haircuts: 'cut', 'Add-ons': null, Locs: 'braids', Braids: 'braids', Consults: null }

// Hero slideshow: real in-shop ambiance photos only (no stock). [src, alt, focus point]
export const HERO = [
  ['img/shop-1.jpg', 'Inside Versatility Studios at 88 Centre St N, Oshawa', 'center'],
  ['img/shop-3.jpg', 'Client in the chair at Versatility Studios', 'center 60%'],
  ['img/shop-4.jpg', 'A barber at work under the ring lights at Versatility Studios', '55% 35%'],
  ['img/shop-2.jpg', 'The Versatility Studios team in the shop', 'center 40%'],
  ['img/shop-6.jpg', 'A barber at work by the window at Versatility Studios', 'center 40%'],
  ['img/shop-5.jpg', 'Styling a curly cut at Versatility Studios', '35% center'],
]

export const SHOTS = [
  ['img/work-01.jpg', 'Curly top with a low taper'],
  ['img/work-02.jpg', 'Cornrows with a sharp lineup'],
  ['img/work-03.jpg', 'Textured curly fringe with a full beard'],
  ['img/work-04.jpg', 'Stitch braids'],
  ['img/work-05.jpg', 'Curly top with a fresh lineup'],
  ['img/work-06.jpg', 'Two-strand twists'],
  ['img/work-07.jpg', 'Clean taper with a sharp lineup'],
  ['img/work-08.jpg', 'Long braids with clean parts'],
  ['img/work-09.jpg', 'Textured crop with a taper fade'],
  ['img/work-10.jpg', 'Box braids with sharp parts'],
  ['img/w2.jpg', 'Curly top with a sharp taper'],
]

// Summaries of the Google reviews shown on versatilitystudios.ca, not quotes
export const REVIEWS = [
  ['Aaron B.', 'Attention to detail and a clean fade.'],
  ['Krystal G.', 'Last-minute cut for her son. Easy booking, friendly barber.'],
  ['Camdyn M.', 'Found his barber on Instagram. Good vibes, perfect cut.'],
  ['Colton P.', 'Comfortable shop. His barber delivers every time.'],
  ['Kai G.', 'Sharp, well-blended fade and an enjoyable visit.'],
]

export const DEALS = [
  [2, 'Tuesday', 'Teen Tuesday', '40 to 60 min', 25],
  [3, 'Wednesday', 'College Wednesday', '40 to 45 min', 30],
  [-1, 'Any day', 'Presidential VIP', '80 min', 90],
]

export const FAQ = [
  ['Do I need to book ahead?', 'Booking is recommended to get your preferred time and stylist. Walk-ins are welcome when possible, but not guaranteed.'],
  ['What services do you offer?', 'Precision haircuts, fades, beard trims, hot towel shaves, kids cuts, loc and braid maintenance, and custom sessions.'],
  ['Not sure what to book?', 'Book a $20, 30 minute consultation in person. Out of town? Book the FaceTime consultation instead.'],
  ['Are deposits refundable?', 'Morenadoeshair’s services note that deposits are non-refundable. Check the booking screen for your stylist.'],
  ['How can I pay?', 'Credit, debit, Apple Pay and cash.'],
]

/*
  The Things page (/things): art, memes, songs, videos and other media Jason likes, top to bottom then across. Four kinds of piece:
    { id, type: 'music',   title, by, href, image, preview, note }      image = the small picture (album cover, or any other);
                                                                    preview = a 30-second clip; href = the song on Spotify, for reference, not shown (optional);
                                                                    note = Jason's own few words, under a line at the foot of the card (optional);
                                                                    tracks: [{ id, title, preview }, …] in place of preview puts several songs on one card,
                                                                    under title when they share one;
                                                                    year, clip = for an album: when it came out, and the name of the song that plays;
                                                                    albums: [{ id, title, by, image }, …] in place of the rest = covers in a row, the whole card
                                                                    going to link
    { id, type: 'video',   title, by, src, alt, ratio }             ratio = width / height; alt if there is no title
                                                                    (youtube: 'id' in place of src for a YouTube video;
                                                                    list: { id, note, picksNote, picks: [{ title, youtube }] } = a playlist:
                                                                    linked under the picture, with a few of its videos to pick from)
    { id, type: 'art',     title, by, src, alt, ratio }             any picture: art, a photo, a meme (title and by are optional)
    { id, type: 'writing', title, by, text: ['paragraph', …] }      or lines: ['line', …] for a poem; href links the title;
                                                                    image, ratio in place of text = a Substack piece: its picture on top, the whole
                                                                    card going to href
*/
export const pieces = [
  { id: 'guatemala', type: 'art', title: 'Guatemala', src: '/things/guatemala.jpg', alt: 'Red-barked trees and wildflowers above a rocky green river, with low cloud around a forested hilltop', ratio: 720 / 1280 },
  { id: 'crying-laughing', type: 'music', title: 'Crying Laughing Loving Lying', by: 'Labi Siffre', year: 1972, clip: 'Blue Lady', image: '/things/covers/crying-laughing.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/e7/6b/44/e76b4481-5f4d-addb-c156-6e902b18ce40/mzaf_12408170867610125165.plus.aac.p.m4a' },
  { id: 'pink-clouds', type: 'art', src: '/things/pink-clouds.jpg', alt: 'Glowing pink clouds over a white village on a hillside, with a lone tower on the rocky peak above it', ratio: 1689 / 1266 },
  { id: 'heaven-knows', type: 'music', title: 'Heaven Knows I’m Miserable Now', by: 'The Smiths', image: '/things/covers/heaven-knows.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/97/11/51/9711512f-2cff-9c03-7700-03b4813dfd36/mzaf_14959053674112909183.plus.aac.p.m4a' },
  { id: 'chariots', type: 'art', src: '/things/chariots.jpg', alt: 'Rooftop statues of two charioteers and their horses, dark against a deep orange sunset over a city', ratio: 2078 / 1558 },
  {
    id: 'broken-home', type: 'music', title: 'On Coming from a Broken Home', by: 'Gil Scott-Heron', image: '/things/covers/im-new-here.jpg',
    tracks: [
      { id: 'broken-home-1', title: 'Pt. 1', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/ca/1f/2a/ca1f2ab9-7060-9784-e069-420388d492dc/mzaf_2655879091146018766.plus.aac.p.m4a' },
      { id: 'broken-home-2', title: 'Pt. 2', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/54/18/fd/5418fd1c-45ef-ae2b-1572-45749575e5eb/mzaf_1315898130290056459.plus.aac.p.m4a' },
    ],
  },
  { id: 'wall-edge', type: 'art', src: '/things/wall-edge.jpg', alt: 'A person in a plaid shirt, seen from behind, crouching on the narrow top of a ruined wall high above a wooded valley', ratio: 1558 / 1558 },
  { id: 'strange-religion', type: 'music', title: 'Strange Religion', by: 'Mark Lanegan', href: 'https://open.spotify.com/track/1uub7ckJgztwNpyADV2cyT', image: '/things/covers/strange-religion.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/e5/c1/bf/e5c1bf26-bebc-f930-e735-b9a2f3f04df4/mzaf_4565020507516294063.plus.aac.p.m4a' },
  { id: 'couple-minutes', type: 'video', title: 'A Couple Minutes', by: 'Faris Azim & Hae Ni', youtube: 'yauFdGREh8I', ratio: 16 / 9 },
  { id: 'hello', type: 'music', title: 'Hello', by: 'Erykah Badu', image: '/things/covers/hello.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/70/97/02/709702b2-dd10-e125-fdf2-f0575a7cb044/mzaf_3713688096675045532.plus.aac.p.m4a' },
  { id: 'case-in-point', type: 'art', title: 'Case in point', src: '/things/case-in-point.jpg', alt: 'A person sitting in a brick and stone archway, pointing a small camera back at the photographer', ratio: 1248 / 1558 },
  { id: 'caught-in-a-jam', type: 'music', title: 'Caught In A Jam', by: 'Portraits Of Tracy', note: 'after 1:55 slaps', href: 'https://open.spotify.com/track/67aVjLV3z4QqlXMBrGoOOJ', image: '/things/covers/caught-in-a-jam.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/c6/b0/24/c6b02434-3f5b-0e9a-48a2-7116abefe1d3/mzaf_2520526090746118764.plus.aac.p.m4a' },
  { id: 'looking-for-alice', type: 'writing', title: 'Looking for Alice', by: 'Henrik Karlsson', href: 'https://www.henrikkarlsson.xyz/p/looking-for-alice', image: '/things/looking-for-alice.jpg', ratio: 800 / 688 },
  { id: 'san-lucas', type: 'music', title: 'San Lucas', by: 'Kevin Kaarl', image: '/things/covers/san-lucas.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/ac/35/85/ac3585d9-46f8-0762-98da-647c3691c1db/mzaf_2472566952749137465.plus.aac.p.m4a' },
  { id: 'red-rocks', type: 'art', src: '/things/red-rocks.jpg', alt: 'Three people in silhouette climbing a big red rock under a deep blue sky with sunbeams', ratio: 1558 / 1558 },
  { id: 'just-for-now', type: 'music', title: 'Just for Now', by: 'Imogen Heap', href: 'https://open.spotify.com/track/6ifbPf9vldlIJwYKrBFktx', image: '/things/covers/just-for-now.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/49/99/0f/49990f1d-33b8-34ad-7eb5-25806ca8d361/mzaf_7864332620560709118.plus.aac.p.m4a' },
  { id: 'bougainvillea', type: 'art', src: '/things/bougainvillea.jpg', alt: 'Bright pink bougainvillea spilling over a white wall, a lantern and a balcony full of potted flowers', ratio: 1246 / 1558 },
  { id: 'bag-lady', type: 'music', title: 'Bag Lady (Cheeba Sac Radio Edit)', by: 'Erykah Badu', href: 'https://open.spotify.com/track/7uAL8lsESR9Nl03BzHlKhF', image: '/things/covers/bag-lady.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/8e/7a/37/8e7a375e-1f13-9696-bbc2-3c0fe773e1a5/mzaf_4013681361112285386.plus.aac.p.m4a' },
  { id: 'bebe-para-olvidar', type: 'art', title: 'Bebe para olvidar, pero no te olvides de pagar, Zahara de la Sierra', src: '/things/bebe-para-olvidar.jpg', alt: 'An orange painted tile set in a white wall, with hills and a yellow sky behind a railing. It reads "Bebe para olvidar, pero no te olvides de pagar."', ratio: 1168 / 1558 },
  {
    id: 'brainstory', type: 'music', by: 'Brainstory', image: '/things/covers/buck.jpg',
    tracks: [
      { id: 'dead-end', title: 'Dead End', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b7/6c/1f/b76c1ff7-77d6-5202-da1b-88e40d2b7802/mzaf_12512299838603914046.plus.aac.p.m4a' },
      { id: 'mnemophobia', title: 'Mnemophobia', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d8/4f/38/d84f38b2-99fb-cfe9-8793-82711299c32f/mzaf_5935167538793082295.plus.aac.p.m4a' },
    ],
  },
  {
    id: 'daze', type: 'video', title: 'orion sun(DAZE)', youtube: 'LvUl2qF_0B8', ratio: 16 / 9, // the first of 38
    list: {
      id: 'PLOCIpZH7RL8D_zD_6yy5Br4JkIMt5l0fJ', note: 'so glad i found these hidden gems',
      picksNote: 'some favorites:',
      picks: [{ title: '26', youtube: 'V1KvAvd9YqU' }, { title: '28', youtube: 'nZ_Y8u3Rg6U' }, { title: '12', youtube: '8-girFbnO5I' }],
    },
  },
  {
    id: 'citizenship', type: 'writing', title: 'Citizenship in a Republic', by: 'Theodore Roosevelt', href: 'https://www.presidency.ucsb.edu/documents/address-the-sorbonne-paris-france-citizenship-republic',
    text: ['but who does actually strive to do the deeds'],
  },
  { id: 'bikini-shop', type: 'art', src: '/things/bikini-shop.jpg', alt: 'A wooden sign with an arrow, reading “Bikini shop, witchy stuff, coffee”, in front of a stone wall and a porch with yellow railings', ratio: 1168 / 1558 },
  { id: 'call-it-morning', type: 'music', title: 'I Think I’ll Call It Morning', by: 'Gil Scott-Heron', image: '/things/covers/call-it-morning.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/5f/ef/1e/5fef1e7d-84a3-f2e1-6d22-6a1be17cbf47/mzaf_4750889262689451468.plus.aac.p.m4a' },
  { id: 'field-walk', type: 'art', src: '/things/field-walk.jpg', alt: 'A person in a straw hat walking up a dry golden field with a stick, a black and white dog nearby and olive trees behind', ratio: 2078 / 1558 },
  { id: 'day-dreaming', type: 'music', title: 'Day Dreaming', by: 'Aretha Franklin', image: '/things/covers/day-dreaming.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/6c/eb/d6/6cebd6fa-3725-6bab-5e3b-ac5ef30d2086/mzaf_16908689151983963309.plus.aac.p.m4a' },
  { id: 'messy-room', type: 'video', title: 'sums up living in my frat house pretty well', src: '/things/messy-room.mp4', alt: 'a five-second clip of two people in a messy attic bedroom', ratio: 9 / 16 },
  { id: 'riot', type: 'music', title: 'Riot', by: 'Hugh Masekela', href: 'https://open.spotify.com/track/0NgWjH7sR02ixho2k8Hfrj', image: '/things/covers/riot.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/19/21/bc/1921bc25-6086-f4b4-aaab-78bcb7ec6ebc/mzaf_6723034841058898284.plus.aac.p.m4a' },
  { id: 'sun-stick', type: 'art', src: '/things/sun-stick.jpg', alt: 'Two people on a rocky hilltop above a wide river, holding up a very tall stick that lines up with the sun', ratio: 1168 / 1558 },
  { id: 'give-love', type: 'music', title: 'Give Love', by: 'Labi Siffre', href: 'https://open.spotify.com/track/4MnM7lo6p63SIiSmvHGpgD', image: '/things/covers/give-love.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d0/ba/82/d0ba82dc-dd7c-db46-71e4-057b5266647d/mzaf_1810784332318984072.plus.aac.p.m4a' },
  { id: 'idaho', type: 'art', src: '/things/idaho.jpg', alt: 'A piece of flatbread shaped like the state of Idaho, in a black frying pan on a white stove', ratio: 1168 / 1558 },
  {
    id: 'this-is-water', type: 'writing', title: 'This Is Water', by: 'David Foster Wallace', href: 'https://fs.blog/david-foster-wallace-this-is-water/',
    text: [
      'Worship power, you will end up feeling weak and afraid, and you will need ever more power over others to numb you to your own fear. Worship your intellect, being seen as smart, you will end up feeling stupid, a fraud, always on the verge of being found out. But the insidious thing about these forms of worship is not that they’re evil or sinful, it’s that they’re unconscious. They are default settings.',
    ],
  },
  { id: 'mossy-water', type: 'art', src: '/things/mossy-water.jpg', alt: 'Close-up of water running over a mossy, rust-coloured edge, blurred blue at the top', ratio: 1208 / 1207 },
  { id: 'fleeting-moments', type: 'music', title: 'A Collection of Fleeting Moments and Daydreams', by: 'Orion Sun', year: 2020, clip: 'Space Jam - An Odyssey', image: '/things/covers/fleeting-moments.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/55/db/36/55db36ee-17c7-73cd-476e-1cc2187f42fe/mzaf_8951224709082930483.plus.aac.p.m4a' },
  { id: 'alley', type: 'art', title: 'tbc, not me', src: '/things/alley.jpg', alt: 'A lone figure in silhouette at the far end of a lamplit alley at night, with murals along one wall', ratio: 1238 / 928 },
  { id: 'the-end', type: 'music', title: 'The End', by: 'The Doors', href: 'https://open.spotify.com/track/5UgT7w6zVZjP3oyawMzbiK', image: '/things/covers/the-end.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/52/d2/78/52d2788f-5bc2-a486-a805-a7c00109a6ea/mzaf_15424530324779408736.plus.aac.p.m4a' },
  { id: 'samba-de-orfeu', type: 'video', title: 'Samba de Orfeu', by: 'Black Orpheus', youtube: '7wzC1OroCUk', ratio: 4 / 3 },
  { id: 'never-have-sex', type: 'music', title: 'We’ll Never Have Sex', by: 'Leith Ross', image: '/things/covers/never-have-sex.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/aa/a5/e8/aaa5e8de-2015-e1be-6c5c-3cb5135ee135/mzaf_2644232104323332609.plus.aac.p.m4a' },
  { id: 'bus-ride', type: 'art', src: '/things/bus-ride.jpg', alt: 'On a city bus, a small child stands on a seat to look out of the window while two older passengers watch, a cactus poking out of a shopping bag between them', ratio: 1512 / 1209 },
  { id: 'lilac-wine', type: 'music', title: 'Lilac Wine', by: 'Nina Simone', image: '/things/covers/lilac-wine.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/e0/54/b6/e054b6e7-9964-8d89-bb9e-ba4ed0f6a49d/mzaf_17565437350816950249.plus.aac.p.m4a' },
  { id: 'white-village', type: 'art', title: 'zoom in to see a 90+ year old man doing his daily shepherding', src: '/things/white-village.jpg', alt: 'A white hillside village under a rocky cliff in golden light, with a small flock of sheep and olive trees in the mown field below', ratio: 1168 / 1558 },
  { id: 'untitled', type: 'music', title: 'Untitled (How Does It Feel)', by: 'D’Angelo', image: '/things/covers/untitled.jpg', preview: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/7b/cf/73/7bcf7371-4602-7fc5-1abb-271ad12793cd/mzaf_14567856399701536994.plus.aac.p.m4a' },
  { id: 'point-reflection', type: 'art', src: '/things/point-reflection.jpg', alt: 'A split log in the woods with handwriting on it: “Point Reflection”, a star of arrows, and “you made it smile #33”', ratio: 2078 / 1558 },
  {
    id: 'doom', type: 'music', link: 'https://open.spotify.com/playlist/5WTD02oULCcIA8ax1faKSl',
    albums: [
      { id: 'doomsday', title: 'Operation: Doomsday (Complete)', by: 'MF DOOM', image: '/things/covers/doomsday.jpg' },
      { id: 'madvillainy', title: 'Madvillainy', by: 'Madvillain', image: '/things/covers/madvillainy.jpg' },
      { id: 'mm-food', title: 'MM..FOOD', by: 'MF DOOM', image: '/things/covers/mm-food.jpg' },
    ],
  },
  { id: 'night-ride', type: 'art', src: '/things/night-ride.jpg', alt: 'A blurry night shot from a bike lane, following a cyclist with a red tail light past a row of street lamps', ratio: 1168 / 1558 },
  { id: 'pop-this-heat', type: 'music', title: 'Pop this Heat', by: 'JPEGMAFIA', href: 'https://open.spotify.com/track/5N6TbjoGugHK73oMOi66aV', image: '/things/covers/pop-this-heat.jpg', preview: 'https://p.scdn.co/mp3-preview/a56596c494b52f80a215e3de6b3f76110066e327' },
  { id: 'raindrops', type: 'art', src: '/things/raindrops.jpg', alt: 'Raindrops on a window, each one holding a small orange sun, with the low sun glowing behind them', ratio: 1168 / 1558 },
];

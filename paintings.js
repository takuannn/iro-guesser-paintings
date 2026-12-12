(function () {
  "use strict";

  const PAINTINGS = [
  {
    "id": "mona-lisa",
    "title": "モナ・リザ",
    "artist": "レオナルド・ダ・ヴィンチ",
    "localUrl": "assets/paintings/mona-lisa.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg/960px-Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow",
      "orange",
      "red"
    ],
    "pins": [
      {
        "x": 0.457,
        "y": 0.1733,
        "hue": "yellow",
        "rgb": {
          "r": 228,
          "g": 187,
          "b": 92
        },
        "hex": "#E4BB5C"
      },
      {
        "x": 0.4371,
        "y": 0.7867,
        "hue": "orange",
        "rgb": {
          "r": 191,
          "g": 141,
          "b": 60
        },
        "hex": "#BF8D3C"
      },
      {
        "x": 0.0795,
        "y": 0.5733,
        "hue": "red",
        "rgb": {
          "r": 118,
          "g": 56,
          "b": 42
        },
        "hex": "#76382A"
      }
    ],
    "emoji": "🖼️",
    "difficulty": "advanced",
    "titleKana": "モナ・リザ",
    "titleRuby": [
      "モナ・リザ"
    ],
    "artistKana": "レオナルド・ダ・ヴィンチ",
    "artistRuby": [
      "レオナルド・ダ・ヴィンチ"
    ]
  },
  {
    "id": "starry-night",
    "title": "星月夜",
    "artist": "フィンセント・ファン・ゴッホ",
    "localUrl": "assets/paintings/starry-night.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/960px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow",
      "blue"
    ],
    "pins": [
      {
        "x": 0.8944,
        "y": 0.2044,
        "hue": "yellow",
        "rgb": {
          "r": 185,
          "g": 162,
          "b": 37
        },
        "hex": "#B9A225"
      },
      {
        "x": 0.4155,
        "y": 0.1156,
        "hue": "blue",
        "rgb": {
          "r": 45,
          "g": 64,
          "b": 143
        },
        "hex": "#2D408F"
      },
      {
        "x": 0.8239,
        "y": 0.3644,
        "hue": "blue",
        "rgb": {
          "r": 80,
          "g": 118,
          "b": 166
        },
        "hex": "#5076A6"
      }
    ],
    "emoji": "🌃",
    "difficulty": "beginner",
    "titleKana": "ほしづきよ",
    "titleRuby": [
      [
        "星月夜",
        "ほしづきよ"
      ]
    ],
    "artistKana": "フィンセント・ファン・ゴッホ",
    "artistRuby": [
      "フィンセント・ファン・ゴッホ"
    ]
  },
  {
    "id": "pearl-earring",
    "title": "真珠の耳飾りの少女",
    "artist": "ヨハネス・フェルメール",
    "localUrl": "assets/paintings/pearl-earring.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Meisje_met_de_parel.jpg/960px-Meisje_met_de_parel.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "orange",
      "blue"
    ],
    "pins": [
      {
        "x": 0.4766,
        "y": 0.8333,
        "hue": "orange",
        "rgb": {
          "r": 218,
          "g": 161,
          "b": 85
        },
        "hex": "#DAA155"
      },
      {
        "x": 0.7682,
        "y": 0.5133,
        "hue": "orange",
        "rgb": {
          "r": 234,
          "g": 201,
          "b": 140
        },
        "hex": "#EAC98C"
      },
      {
        "x": 0.6016,
        "y": 0.2111,
        "hue": "blue",
        "rgb": {
          "r": 69,
          "g": 111,
          "b": 155
        },
        "hex": "#456F9B"
      }
    ],
    "emoji": "💎",
    "difficulty": "intermediate",
    "titleKana": "しんじゅのみみかざりのしょうじょ",
    "titleRuby": [
      [
        "真珠",
        "しんじゅ"
      ],
      "の",
      [
        "耳飾",
        "みみかざ"
      ],
      "りの",
      [
        "少女",
        "しょうじょ"
      ]
    ],
    "artistKana": "ヨハネス・フェルメール",
    "artistRuby": [
      "ヨハネス・フェルメール"
    ]
  },
  {
    "id": "the-scream",
    "title": "叫び",
    "artist": "エドヴァルド・ムンク",
    "localUrl": "assets/paintings/the-scream.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg/960px-Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "orange",
      "red"
    ],
    "pins": [
      {
        "x": 0.6749,
        "y": 0.2422,
        "hue": "orange",
        "rgb": {
          "r": 180,
          "g": 116,
          "b": 51
        },
        "hex": "#B47433"
      },
      {
        "x": 0.1019,
        "y": 0.1356,
        "hue": "red",
        "rgb": {
          "r": 169,
          "g": 71,
          "b": 49
        },
        "hex": "#A94731"
      },
      {
        "x": 0.3664,
        "y": 0.0644,
        "hue": "orange",
        "rgb": {
          "r": 166,
          "g": 124,
          "b": 94
        },
        "hex": "#A67C5E"
      }
    ],
    "emoji": "😱",
    "difficulty": "beginner",
    "titleKana": "さけび",
    "titleRuby": [
      [
        "叫",
        "さけ"
      ],
      "び"
    ],
    "artistKana": "エドヴァルド・ムンク",
    "artistRuby": [
      "エドヴァルド・ムンク"
    ]
  },
  {
    "id": "great-wave",
    "title": "富嶽三十六景 神奈川沖浪裏",
    "artist": "葛飾北斎",
    "localUrl": "assets/paintings/great-wave.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/The_Great_Wave_off_Kanagawa.jpg/960px-The_Great_Wave_off_Kanagawa.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow",
      "blue"
    ],
    "pins": [
      {
        "x": 0.6017,
        "y": 0.9106,
        "hue": "yellow",
        "rgb": {
          "r": 214,
          "g": 186,
          "b": 118
        },
        "hex": "#D6BA76"
      },
      {
        "x": 0.5833,
        "y": 0.7464,
        "hue": "blue",
        "rgb": {
          "r": 14,
          "g": 26,
          "b": 85
        },
        "hex": "#0E1A55"
      },
      {
        "x": 0.3617,
        "y": 0.2536,
        "hue": "blue",
        "rgb": {
          "r": 9,
          "g": 18,
          "b": 76
        },
        "hex": "#09124C"
      }
    ],
    "emoji": "🌊",
    "difficulty": "beginner",
    "titleKana": "ふがくさんじゅうろっけい かながわおきなみうら",
    "titleRuby": [
      [
        "富嶽三十六景",
        "ふがくさんじゅうろっけい"
      ],
      " ",
      [
        "神奈川沖浪裏",
        "かながわおきなみうら"
      ]
    ],
    "artistKana": "かつしかほくさい",
    "artistRuby": [
      [
        "葛飾北斎",
        "かつしかほくさい"
      ]
    ]
  },
  {
    "id": "last-supper",
    "title": "最後の晩餐",
    "artist": "レオナルド・ダ・ヴィンチ",
    "localUrl": "assets/paintings/last-supper.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Last_Supper_by_Leonardo_da_Vinci.jpg/960px-Last_Supper_by_Leonardo_da_Vinci.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "orange",
      "red"
    ],
    "pins": [
      {
        "x": 0.825,
        "y": 0.5495,
        "hue": "orange",
        "rgb": {
          "r": 153,
          "g": 109,
          "b": 54
        },
        "hex": "#996D36"
      },
      {
        "x": 0.465,
        "y": 0.6216,
        "hue": "red",
        "rgb": {
          "r": 188,
          "g": 121,
          "b": 100
        },
        "hex": "#BC7964"
      },
      {
        "x": 0.6967,
        "y": 0.5075,
        "hue": "orange",
        "rgb": {
          "r": 194,
          "g": 146,
          "b": 112
        },
        "hex": "#C29270"
      }
    ],
    "emoji": "🍷",
    "difficulty": "intermediate",
    "titleKana": "さいごのばんさん",
    "titleRuby": [
      [
        "最後",
        "さいご"
      ],
      "の",
      [
        "晩餐",
        "ばんさん"
      ]
    ],
    "artistKana": "レオナルド・ダ・ヴィンチ",
    "artistRuby": [
      "レオナルド・ダ・ヴィンチ"
    ]
  },
  {
    "id": "creation-of-adam",
    "title": "アダムの創造",
    "artist": "ミケランジェロ",
    "localUrl": "assets/paintings/creation-of-adam.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Michelangelo_-_Creation_of_Adam_%28cropped%29.jpg/960px-Michelangelo_-_Creation_of_Adam_%28cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow",
      "orange",
      "red"
    ],
    "pins": [
      {
        "x": 0.8167,
        "y": 0.1245,
        "hue": "yellow",
        "rgb": {
          "r": 143,
          "g": 106,
          "b": 30
        },
        "hex": "#8F6A1E"
      },
      {
        "x": 0.5767,
        "y": 0.4542,
        "hue": "orange",
        "rgb": {
          "r": 170,
          "g": 132,
          "b": 71
        },
        "hex": "#AA8447"
      },
      {
        "x": 0.9567,
        "y": 0.1465,
        "hue": "red",
        "rgb": {
          "r": 91,
          "g": 45,
          "b": 31
        },
        "hex": "#5B2D1F"
      }
    ],
    "emoji": "👆",
    "difficulty": "intermediate",
    "titleKana": "あだむのそうぞう",
    "titleRuby": [
      "アダムの",
      [
        "創造",
        "そうぞう"
      ]
    ],
    "artistKana": "ミケランジェロ",
    "artistRuby": [
      "ミケランジェロ"
    ]
  },
  {
    "id": "birth-of-venus",
    "title": "ヴィーナスの誕生",
    "artist": "サンドロ・ボッティチェリ",
    "localUrl": "assets/paintings/birth-of-venus.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project.jpg/960px-Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "orange",
      "yellow",
      "red"
    ],
    "pins": [
      {
        "x": 0.47,
        "y": 0.8594,
        "hue": "orange",
        "rgb": {
          "r": 151,
          "g": 111,
          "b": 50
        },
        "hex": "#976F32"
      },
      {
        "x": 0.6633,
        "y": 0.4748,
        "hue": "yellow",
        "rgb": {
          "r": 92,
          "g": 74,
          "b": 29
        },
        "hex": "#5C4A1D"
      },
      {
        "x": 0.73,
        "y": 0.2069,
        "hue": "red",
        "rgb": {
          "r": 107,
          "g": 61,
          "b": 48
        },
        "hex": "#6B3D30"
      }
    ],
    "emoji": "🐚",
    "difficulty": "beginner",
    "titleKana": "ゔぃーなすのたんじょう",
    "titleRuby": [
      "ヴィーナスの",
      [
        "誕生",
        "たんじょう"
      ]
    ],
    "artistKana": "サンドロ・ボッティチェリ",
    "artistRuby": [
      "サンドロ・ボッティチェリ"
    ]
  },
  {
    "id": "sunflowers",
    "title": "ひまわり",
    "artist": "フィンセント・ファン・ゴッホ",
    "localUrl": "assets/paintings/sunflowers.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Vincent_Willem_van_Gogh_127.jpg/960px-Vincent_Willem_van_Gogh_127.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow"
    ],
    "pins": [
      {
        "x": 0.1485,
        "y": 0.8289,
        "hue": "yellow",
        "rgb": {
          "r": 194,
          "g": 171,
          "b": 18
        },
        "hex": "#C2AB12"
      },
      {
        "x": 0.395,
        "y": 0.5444,
        "hue": "yellow",
        "rgb": {
          "r": 157,
          "g": 124,
          "b": 10
        },
        "hex": "#9D7C0A"
      },
      {
        "x": 0.4846,
        "y": 0.7578,
        "hue": "yellow",
        "rgb": {
          "r": 200,
          "g": 173,
          "b": 63
        },
        "hex": "#C8AD3F"
      }
    ],
    "emoji": "🌻",
    "difficulty": "beginner",
    "titleKana": "ひまわり",
    "titleRuby": [
      "ひまわり"
    ],
    "artistKana": "フィンセント・ファン・ゴッホ",
    "artistRuby": [
      "フィンセント・ファン・ゴッホ"
    ]
  },
  {
    "id": "the-kiss",
    "title": "接吻",
    "artist": "グスタフ・クリムト",
    "localUrl": "assets/paintings/the-kiss.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg/960px-The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow"
    ],
    "pins": [
      {
        "x": 0.6503,
        "y": 0.4711,
        "hue": "yellow",
        "rgb": {
          "r": 214,
          "g": 182,
          "b": 73
        },
        "hex": "#D6B649"
      },
      {
        "x": 0.294,
        "y": 0.08,
        "hue": "yellow",
        "rgb": {
          "r": 177,
          "g": 146,
          "b": 56
        },
        "hex": "#B19238"
      },
      {
        "x": 0.8998,
        "y": 0.8622,
        "hue": "yellow",
        "rgb": {
          "r": 141,
          "g": 118,
          "b": 47
        },
        "hex": "#8D762F"
      }
    ],
    "emoji": "💋",
    "difficulty": "intermediate",
    "titleKana": "せっぷん",
    "titleRuby": [
      [
        "接吻",
        "せっぷん"
      ]
    ],
    "artistKana": "グスタフ・クリムト",
    "artistRuby": [
      "グスタフ・クリムト"
    ]
  },
  {
    "id": "water-lilies",
    "title": "睡蓮",
    "artist": "クロード・モネ",
    "localUrl": "assets/paintings/water-lilies.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Claude_Monet_-_Water_Lilies_-_Google_Art_Project.jpg/960px-Claude_Monet_-_Water_Lilies_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow",
      "blue",
      "purple"
    ],
    "pins": [
      {
        "x": 0.6263,
        "y": 0.9156,
        "hue": "yellow",
        "rgb": {
          "r": 106,
          "g": 94,
          "b": 31
        },
        "hex": "#6A5E1F"
      },
      {
        "x": 0.2589,
        "y": 0.9156,
        "hue": "blue",
        "rgb": {
          "r": 102,
          "g": 109,
          "b": 160
        },
        "hex": "#666DA0"
      },
      {
        "x": 0.2171,
        "y": 0.4067,
        "hue": "purple",
        "rgb": {
          "r": 201,
          "g": 175,
          "b": 229
        },
        "hex": "#C9AFE5"
      }
    ],
    "emoji": "🪷",
    "difficulty": "intermediate",
    "titleKana": "すいれん",
    "titleRuby": [
      [
        "睡蓮",
        "すいれん"
      ]
    ],
    "artistKana": "クロード・モネ",
    "artistRuby": [
      "クロード・モネ"
    ]
  },
  {
    "id": "impression-sunrise",
    "title": "印象・日の出",
    "artist": "クロード・モネ",
    "localUrl": "assets/paintings/impression-sunrise.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Claude_Monet%2C_Impression%2C_soleil_levant.jpg/960px-Claude_Monet%2C_Impression%2C_soleil_levant.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "red",
      "orange"
    ],
    "pins": [
      {
        "x": 0.6159,
        "y": 0.3111,
        "hue": "red",
        "rgb": {
          "r": 208,
          "g": 107,
          "b": 94
        },
        "hex": "#D06B5E"
      },
      {
        "x": 0.583,
        "y": 0.1311,
        "hue": "orange",
        "rgb": {
          "r": 200,
          "g": 169,
          "b": 123
        },
        "hex": "#C8A97B"
      },
      {
        "x": 0.6176,
        "y": 0.6289,
        "hue": "orange",
        "rgb": {
          "r": 189,
          "g": 138,
          "b": 108
        },
        "hex": "#BD8A6C"
      }
    ],
    "emoji": "🌅",
    "difficulty": "intermediate",
    "titleKana": "いんしょう・ひので",
    "titleRuby": [
      [
        "印象",
        "いんしょう"
      ],
      "・",
      [
        "日",
        "ひ"
      ],
      "の",
      [
        "出",
        "で"
      ]
    ],
    "artistKana": "クロード・モネ",
    "artistRuby": [
      "クロード・モネ"
    ]
  },
  {
    "id": "night-watch",
    "title": "夜警",
    "artist": "レンブラント・ファン・レイン",
    "localUrl": "assets/paintings/night-watch.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/The_Night_Watch_-_HD.jpg/960px-The_Night_Watch_-_HD.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "orange",
      "yellow"
    ],
    "pins": [
      {
        "x": 0.905,
        "y": 0.7067,
        "hue": "orange",
        "rgb": {
          "r": 120,
          "g": 87,
          "b": 44
        },
        "hex": "#78572C"
      },
      {
        "x": 0.3184,
        "y": 0.7533,
        "hue": "yellow",
        "rgb": {
          "r": 161,
          "g": 140,
          "b": 95
        },
        "hex": "#A18C5F"
      },
      {
        "x": 0.6257,
        "y": 0.72,
        "hue": "orange",
        "rgb": {
          "r": 171,
          "g": 141,
          "b": 90
        },
        "hex": "#AB8D5A"
      }
    ],
    "emoji": "🥁",
    "difficulty": "advanced",
    "titleKana": "やけい",
    "titleRuby": [
      [
        "夜警",
        "やけい"
      ]
    ],
    "artistKana": "レンブラント・ファン・レイン",
    "artistRuby": [
      "レンブラント・ファン・レイン"
    ]
  },
  {
    "id": "las-meninas",
    "title": "ラス・メニーナス",
    "artist": "ディエゴ・ベラスケス",
    "localUrl": "assets/paintings/las-meninas.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Las_Meninas%2C_by_Diego_Vel%C3%A1zquez%2C_from_Prado_in_Google_Earth.jpg/960px-Las_Meninas%2C_by_Diego_Vel%C3%A1zquez%2C_from_Prado_in_Google_Earth.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "orange",
      "red"
    ],
    "pins": [
      {
        "x": 0.3785,
        "y": 0.94,
        "hue": "orange",
        "rgb": {
          "r": 156,
          "g": 102,
          "b": 64
        },
        "hex": "#9C6640"
      },
      {
        "x": 0.5524,
        "y": 0.9489,
        "hue": "orange",
        "rgb": {
          "r": 137,
          "g": 86,
          "b": 50
        },
        "hex": "#895632"
      },
      {
        "x": 0.4118,
        "y": 0.7533,
        "hue": "red",
        "rgb": {
          "r": 75,
          "g": 29,
          "b": 14
        },
        "hex": "#4B1D0E"
      }
    ],
    "emoji": "👗",
    "difficulty": "advanced",
    "titleKana": "らす・めにーなす",
    "titleRuby": [
      "ラス・メニーナス"
    ],
    "artistKana": "ディエゴ・ベラスケス",
    "artistRuby": [
      "ディエゴ・ベラスケス"
    ]
  },
  {
    "id": "school-of-athens",
    "title": "アテナイの学堂",
    "artist": "ラファエロ・サンティ",
    "localUrl": "assets/paintings/school-of-athens.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/%22The_School_of_Athens%22_by_Raffaello_Sanzio_da_Urbino.jpg/960px-%22The_School_of_Athens%22_by_Raffaello_Sanzio_da_Urbino.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "orange",
      "yellow"
    ],
    "pins": [
      {
        "x": 0.6103,
        "y": 0.5867,
        "hue": "orange",
        "rgb": {
          "r": 206,
          "g": 136,
          "b": 75
        },
        "hex": "#CE884B"
      },
      {
        "x": 0.3724,
        "y": 0.48,
        "hue": "yellow",
        "rgb": {
          "r": 173,
          "g": 151,
          "b": 91
        },
        "hex": "#AD975B"
      },
      {
        "x": 0.4155,
        "y": 0.8867,
        "hue": "orange",
        "rgb": {
          "r": 117,
          "g": 70,
          "b": 19
        },
        "hex": "#754613"
      }
    ],
    "emoji": "🏛️",
    "difficulty": "intermediate",
    "titleKana": "あてないのがくどう",
    "titleRuby": [
      "アテナイの",
      [
        "学堂",
        "がくどう"
      ]
    ],
    "artistKana": "ラファエロ・サンティ",
    "artistRuby": [
      "ラファエロ・サンティ"
    ]
  },
  {
    "id": "la-grande-jatte",
    "title": "グランド・ジャット島の日曜日の午後",
    "artist": "ジョルジュ・スーラ",
    "localUrl": "assets/paintings/la-grande-jatte.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7d/A_Sunday_on_La_Grande_Jatte%2C_Georges_Seurat%2C_1884.jpg/960px-A_Sunday_on_La_Grande_Jatte%2C_Georges_Seurat%2C_1884.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "red",
      "yellow"
    ],
    "pins": [
      {
        "x": 0.48,
        "y": 0.1604,
        "hue": "red",
        "rgb": {
          "r": 176,
          "g": 79,
          "b": 47
        },
        "hex": "#B04F2F"
      },
      {
        "x": 0.3733,
        "y": 0.5414,
        "hue": "yellow",
        "rgb": {
          "r": 181,
          "g": 168,
          "b": 65
        },
        "hex": "#B5A841"
      },
      {
        "x": 0.64,
        "y": 0.401,
        "hue": "yellow",
        "rgb": {
          "r": 202,
          "g": 189,
          "b": 99
        },
        "hex": "#CABD63"
      }
    ],
    "emoji": "🌳",
    "difficulty": "beginner",
    "titleKana": "ぐらんど・じゃっととうのにちようびのごご",
    "titleRuby": [
      "グランド・ジャット",
      [
        "島",
        "とう"
      ],
      "の",
      [
        "日曜日",
        "にちようび"
      ],
      "の",
      [
        "午後",
        "ごご"
      ]
    ],
    "artistKana": "ジョルジュ・スーラ",
    "artistRuby": [
      "ジョルジュ・スーラ"
    ]
  },
  {
    "id": "liberty-leading",
    "title": "民衆を導く自由の女神",
    "artist": "ウジェーヌ・ドラクロワ",
    "localUrl": "assets/paintings/liberty-leading.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Eug%C3%A8ne_Delacroix_-_Le_28_Juillet._La_Libert%C3%A9_guidant_le_peuple.jpg/960px-Eug%C3%A8ne_Delacroix_-_Le_28_Juillet._La_Libert%C3%A9_guidant_le_peuple.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "red",
      "yellow",
      "orange"
    ],
    "pins": [
      {
        "x": 0.4207,
        "y": 0.1511,
        "hue": "red",
        "rgb": {
          "r": 172,
          "g": 53,
          "b": 36
        },
        "hex": "#AC3524"
      },
      {
        "x": 0.549,
        "y": 0.3822,
        "hue": "yellow",
        "rgb": {
          "r": 205,
          "g": 172,
          "b": 100
        },
        "hex": "#CDAC64"
      },
      {
        "x": 0.1497,
        "y": 0.8444,
        "hue": "orange",
        "rgb": {
          "r": 157,
          "g": 126,
          "b": 70
        },
        "hex": "#9D7E46"
      }
    ],
    "emoji": "🗽",
    "difficulty": "beginner",
    "titleKana": "みんしゅうをみちびくじゆうのめがみ",
    "titleRuby": [
      [
        "民衆",
        "みんしゅう"
      ],
      "を",
      [
        "導",
        "みちび"
      ],
      "く",
      [
        "自由",
        "じゆう"
      ],
      "の",
      [
        "女神",
        "めがみ"
      ]
    ],
    "artistKana": "ウジェーヌ・ドラクロワ",
    "artistRuby": [
      "ウジェーヌ・ドラクロワ"
    ]
  },
  {
    "id": "cafe-terrace",
    "title": "夜のカフェテラス",
    "artist": "フィンセント・ファン・ゴッホ",
    "localUrl": "assets/paintings/cafe-terrace.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Van_Gogh_-_Terrace_of_a_Caf%C3%A9_at_Night_%28Place_du_Forum%29_1888.jpg/960px-Van_Gogh_-_Terrace_of_a_Caf%C3%A9_at_Night_%28Place_du_Forum%29_1888.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "blue",
      "yellow",
      "orange"
    ],
    "pins": [
      {
        "x": 0.5679,
        "y": 0.1178,
        "hue": "blue",
        "rgb": {
          "r": 10,
          "g": 79,
          "b": 147
        },
        "hex": "#0A4F93"
      },
      {
        "x": 0.3241,
        "y": 0.3133,
        "hue": "yellow",
        "rgb": {
          "r": 160,
          "g": 125,
          "b": 26
        },
        "hex": "#A07D1A"
      },
      {
        "x": 0.3241,
        "y": 0.5444,
        "hue": "orange",
        "rgb": {
          "r": 151,
          "g": 106,
          "b": 22
        },
        "hex": "#976A16"
      }
    ],
    "emoji": "☕",
    "difficulty": "beginner",
    "titleKana": "よるのかふぇてらす",
    "titleRuby": [
      [
        "夜",
        "よる"
      ],
      "のカフェテラス"
    ],
    "artistKana": "フィンセント・ファン・ゴッホ",
    "artistRuby": [
      "フィンセント・ファン・ゴッホ"
    ]
  },
  {
    "id": "milkmaid",
    "title": "牛乳を注ぐ女",
    "artist": "ヨハネス・フェルメール",
    "localUrl": "assets/paintings/milkmaid.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Johannes_Vermeer_-_Het_melkmeisje_-_Google_Art_Project.jpg/960px-Johannes_Vermeer_-_Het_melkmeisje_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow",
      "blue",
      "orange"
    ],
    "pins": [
      {
        "x": 0.4988,
        "y": 0.3244,
        "hue": "yellow",
        "rgb": {
          "r": 222,
          "g": 195,
          "b": 119
        },
        "hex": "#DEC377"
      },
      {
        "x": 0.3641,
        "y": 0.7511,
        "hue": "blue",
        "rgb": {
          "r": 29,
          "g": 78,
          "b": 134
        },
        "hex": "#1D4E86"
      },
      {
        "x": 0.6933,
        "y": 0.3778,
        "hue": "orange",
        "rgb": {
          "r": 156,
          "g": 121,
          "b": 62
        },
        "hex": "#9C793E"
      }
    ],
    "emoji": "🥛",
    "difficulty": "intermediate",
    "titleKana": "ぎゅうにゅうをそそぐおんな",
    "titleRuby": [
      [
        "牛乳",
        "ぎゅうにゅう"
      ],
      "を",
      [
        "注",
        "そそ"
      ],
      "ぐ",
      [
        "女",
        "おんな"
      ]
    ],
    "artistKana": "ヨハネス・フェルメール",
    "artistRuby": [
      "ヨハネス・フェルメール"
    ]
  },
  {
    "id": "arnolfini-portrait",
    "title": "アルノルフィーニ夫妻像",
    "artist": "ヤン・ファン・エイク",
    "localUrl": "assets/paintings/arnolfini-portrait.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Van_Eyck_-_Arnolfini_Portrait.jpg/960px-Van_Eyck_-_Arnolfini_Portrait.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "red",
      "green"
    ],
    "pins": [
      {
        "x": 0.9179,
        "y": 0.4578,
        "hue": "red",
        "rgb": {
          "r": 108,
          "g": 44,
          "b": 31
        },
        "hex": "#6C2C1F"
      },
      {
        "x": 0.6444,
        "y": 0.4444,
        "hue": "green",
        "rgb": {
          "r": 56,
          "g": 72,
          "b": 9
        },
        "hex": "#384809"
      },
      {
        "x": 0.7416,
        "y": 0.9044,
        "hue": "green",
        "rgb": {
          "r": 47,
          "g": 67,
          "b": 9
        },
        "hex": "#2F4309"
      }
    ],
    "emoji": "💍",
    "difficulty": "advanced",
    "titleKana": "あるのるふぃーにふさいぞう",
    "titleRuby": [
      "アルノルフィーニ",
      [
        "夫妻像",
        "ふさいぞう"
      ]
    ],
    "artistKana": "ヤン・ファン・エイク",
    "artistRuby": [
      "ヤン・ファン・エイク"
    ]
  },
  {
    "id": "american-gothic",
    "title": "アメリカン・ゴシック",
    "artist": "グラント・ウッド",
    "localUrl": "assets/paintings/american-gothic.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Grant_Wood_-_American_Gothic_-_Google_Art_Project.jpg/960px-Grant_Wood_-_American_Gothic_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "orange",
      "yellow",
      "green"
    ],
    "pins": [
      {
        "x": 0.6756,
        "y": 0.32,
        "hue": "orange",
        "rgb": {
          "r": 206,
          "g": 158,
          "b": 102
        },
        "hex": "#CE9E66"
      },
      {
        "x": 0.1769,
        "y": 0.2533,
        "hue": "yellow",
        "rgb": {
          "r": 200,
          "g": 172,
          "b": 103
        },
        "hex": "#C8AC67"
      },
      {
        "x": 0.0912,
        "y": 0.2333,
        "hue": "green",
        "rgb": {
          "r": 121,
          "g": 135,
          "b": 78
        },
        "hex": "#79874E"
      }
    ],
    "emoji": "🌾",
    "difficulty": "advanced",
    "titleKana": "あめりかん・ごしっく",
    "titleRuby": [
      "アメリカン・ゴシック"
    ],
    "artistKana": "グラント・ウッド",
    "artistRuby": [
      "グラント・ウッド"
    ]
  },
  {
    "id": "garden-of-earthly-delights",
    "title": "快楽の園",
    "artist": "ヒエロニムス・ボス",
    "localUrl": "assets/paintings/garden-of-earthly-delights.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/The_Garden_of_Earthly_Delights_by_Bosch_High_Resolution.jpg/960px-The_Garden_of_Earthly_Delights_by_Bosch_High_Resolution.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "orange",
      "yellow",
      "green"
    ],
    "pins": [
      {
        "x": 0.955,
        "y": 0.8534,
        "hue": "orange",
        "rgb": {
          "r": 135,
          "g": 69,
          "b": 18
        },
        "hex": "#874512"
      },
      {
        "x": 0.065,
        "y": 0.8358,
        "hue": "yellow",
        "rgb": {
          "r": 144,
          "g": 139,
          "b": 37
        },
        "hex": "#908B25"
      },
      {
        "x": 0.625,
        "y": 0.8534,
        "hue": "green",
        "rgb": {
          "r": 117,
          "g": 129,
          "b": 63
        },
        "hex": "#75813F"
      }
    ],
    "emoji": "🍓",
    "difficulty": "advanced",
    "titleKana": "かいらくのその",
    "titleRuby": [
      [
        "快楽",
        "かいらく"
      ],
      "の",
      [
        "園",
        "その"
      ]
    ],
    "artistKana": "ヒエロニムス・ボス",
    "artistRuby": [
      "ヒエロニムス・ボス"
    ]
  },
  {
    "id": "primavera",
    "title": "プリマヴェーラ（春）",
    "artist": "サンドロ・ボッティチェリ",
    "localUrl": "assets/paintings/primavera.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Botticelli-primavera.jpg/960px-Botticelli-primavera.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "red",
      "orange",
      "yellow"
    ],
    "pins": [
      {
        "x": 0.5533,
        "y": 0.6142,
        "hue": "red",
        "rgb": {
          "r": 150,
          "g": 41,
          "b": 24
        },
        "hex": "#962918"
      },
      {
        "x": 0.2933,
        "y": 0.4772,
        "hue": "orange",
        "rgb": {
          "r": 197,
          "g": 151,
          "b": 97
        },
        "hex": "#C59761"
      },
      {
        "x": 0.53,
        "y": 0.2944,
        "hue": "yellow",
        "rgb": {
          "r": 213,
          "g": 187,
          "b": 130
        },
        "hex": "#D5BB82"
      }
    ],
    "emoji": "🌸",
    "difficulty": "advanced",
    "titleKana": "ぷりまゔぇーら（はる）",
    "titleRuby": [
      "プリマヴェーラ（",
      [
        "春",
        "はる"
      ],
      "）"
    ],
    "artistKana": "サンドロ・ボッティチェリ",
    "artistRuby": [
      "サンドロ・ボッティチェリ"
    ]
  },
  {
    "id": "napoleon-crossing-alps",
    "title": "サン＝ベルナール峠を越えるボナパルト",
    "artist": "ジャック＝ルイ・ダヴィッド",
    "localUrl": "assets/paintings/napoleon-crossing-alps.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Jacques-Louis_David_-_Napoleon_Crossing_the_Alps_-_Kunsthistorisches_Museum.jpg/960px-Jacques-Louis_David_-_Napoleon_Crossing_the_Alps_-_Kunsthistorisches_Museum.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "red",
      "orange"
    ],
    "pins": [
      {
        "x": 0.6349,
        "y": 0.32,
        "hue": "red",
        "rgb": {
          "r": 219,
          "g": 57,
          "b": 54
        },
        "hex": "#DB3936"
      },
      {
        "x": 0.4286,
        "y": 0.5333,
        "hue": "orange",
        "rgb": {
          "r": 206,
          "g": 144,
          "b": 67
        },
        "hex": "#CE9043"
      },
      {
        "x": 0.3571,
        "y": 0.2822,
        "hue": "red",
        "rgb": {
          "r": 169,
          "g": 51,
          "b": 43
        },
        "hex": "#A9332B"
      }
    ],
    "emoji": "🐎",
    "difficulty": "beginner",
    "titleKana": "さん＝べるなーるとうげをこえるぼなぱると",
    "titleRuby": [
      "サン＝ベルナール",
      [
        "峠",
        "とうげ"
      ],
      "を",
      [
        "越",
        "こ"
      ],
      "えるボナパルト"
    ],
    "artistKana": "ジャック＝ルイ・ダヴィッド",
    "artistRuby": [
      "ジャック＝ルイ・ダヴィッド"
    ]
  },
  {
    "id": "the-gleaners",
    "title": "落穂拾い",
    "artist": "ジャン＝フランソワ・ミレー",
    "localUrl": "assets/paintings/the-gleaners.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Jean-Fran%C3%A7ois_Millet_-_Gleaners_-_Google_Art_Project_2.jpg/960px-Jean-Fran%C3%A7ois_Millet_-_Gleaners_-_Google_Art_Project_2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow",
      "orange"
    ],
    "pins": [
      {
        "x": 0.16,
        "y": 0.6281,
        "hue": "yellow",
        "rgb": {
          "r": 147,
          "g": 133,
          "b": 86
        },
        "hex": "#938556"
      },
      {
        "x": 0.38,
        "y": 0.5078,
        "hue": "orange",
        "rgb": {
          "r": 157,
          "g": 111,
          "b": 79
        },
        "hex": "#9D6F4F"
      },
      {
        "x": 0.52,
        "y": 0.3474,
        "hue": "yellow",
        "rgb": {
          "r": 179,
          "g": 156,
          "b": 110
        },
        "hex": "#B39C6E"
      }
    ],
    "emoji": "🧺",
    "difficulty": "intermediate",
    "titleKana": "おちぼひろい",
    "titleRuby": [
      [
        "落穂拾",
        "おちぼひろ"
      ],
      "い"
    ],
    "artistKana": "ジャン＝フランソワ・ミレー",
    "artistRuby": [
      "ジャン＝フランソワ・ミレー"
    ]
  },
  {
    "id": "irises",
    "title": "アイリス",
    "artist": "フィンセント・ファン・ゴッホ",
    "localUrl": "assets/paintings/irises.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Irises-Vincent_van_Gogh.jpg/960px-Irises-Vincent_van_Gogh.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "blue",
      "orange",
      "green"
    ],
    "pins": [
      {
        "x": 0.4686,
        "y": 0.7733,
        "hue": "blue",
        "rgb": {
          "r": 55,
          "g": 90,
          "b": 158
        },
        "hex": "#375A9E"
      },
      {
        "x": 0.3362,
        "y": 0.92,
        "hue": "orange",
        "rgb": {
          "r": 156,
          "g": 91,
          "b": 58
        },
        "hex": "#9C5B3A"
      },
      {
        "x": 0.601,
        "y": 0.08,
        "hue": "green",
        "rgb": {
          "r": 149,
          "g": 177,
          "b": 90
        },
        "hex": "#95B15A"
      }
    ],
    "emoji": "💐",
    "difficulty": "beginner",
    "titleKana": "あいりす",
    "titleRuby": [
      "アイリス"
    ],
    "artistKana": "フィンセント・ファン・ゴッホ",
    "artistRuby": [
      "フィンセント・ファン・ゴッホ"
    ]
  },
  {
    "id": "bedroom-in-arles",
    "title": "ファン・ゴッホの寝室",
    "artist": "フィンセント・ファン・ゴッホ",
    "localUrl": "assets/paintings/bedroom-in-arles.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Vincent_van_Gogh_-_De_slaapkamer_-_Google_Art_Project.jpg/960px-Vincent_van_Gogh_-_De_slaapkamer_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow",
      "orange",
      "red"
    ],
    "pins": [
      {
        "x": 0.6667,
        "y": 0.4133,
        "hue": "yellow",
        "rgb": {
          "r": 167,
          "g": 128,
          "b": 6
        },
        "hex": "#A78006"
      },
      {
        "x": 0.8148,
        "y": 0.7067,
        "hue": "orange",
        "rgb": {
          "r": 154,
          "g": 104,
          "b": 9
        },
        "hex": "#9A6809"
      },
      {
        "x": 0.5185,
        "y": 0.5067,
        "hue": "red",
        "rgb": {
          "r": 121,
          "g": 39,
          "b": 13
        },
        "hex": "#79270D"
      }
    ],
    "emoji": "🛏️",
    "difficulty": "beginner",
    "titleKana": "ふぁん・ごっほのしんしつ",
    "titleRuby": [
      "ファン・ゴッホの",
      [
        "寝室",
        "しんしつ"
      ]
    ],
    "artistKana": "フィンセント・ファン・ゴッホ",
    "artistRuby": [
      "フィンセント・ファン・ゴッホ"
    ]
  },
  {
    "id": "japanese-footbridge",
    "title": "睡蓮の池・日本の橋（晩年作）",
    "artist": "クロード・モネ",
    "localUrl": "assets/paintings/japanese-footbridge.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Claude_Monet_-_The_Japanese_Footbridge.jpg/960px-Claude_Monet_-_The_Japanese_Footbridge.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow",
      "orange",
      "red"
    ],
    "pins": [
      {
        "x": 0.1919,
        "y": 0.24,
        "hue": "yellow",
        "rgb": {
          "r": 191,
          "g": 143,
          "b": 7
        },
        "hex": "#BF8F07"
      },
      {
        "x": 0.596,
        "y": 0.08,
        "hue": "orange",
        "rgb": {
          "r": 184,
          "g": 86,
          "b": 14
        },
        "hex": "#B8560E"
      },
      {
        "x": 0.8081,
        "y": 0.1733,
        "hue": "red",
        "rgb": {
          "r": 128,
          "g": 49,
          "b": 24
        },
        "hex": "#803118"
      }
    ],
    "emoji": "🌉",
    "difficulty": "advanced",
    "titleKana": "すいれんのいけ・にほんのはし（ばんねんさく）",
    "titleRuby": [
      [
        "睡蓮",
        "すいれん"
      ],
      "の",
      [
        "池",
        "いけ"
      ],
      "・",
      [
        "日本",
        "にほん"
      ],
      "の",
      [
        "橋",
        "はし"
      ],
      "（",
      [
        "晩年作",
        "ばんねんさく"
      ],
      "）"
    ],
    "artistKana": "クロード・モネ",
    "artistRuby": [
      "クロード・モネ"
    ]
  },
  {
    "id": "moulin-de-la-galette",
    "title": "ムーラン・ド・ラ・ギャレットの舞踏会",
    "artist": "ピエール＝オーギュスト・ルノワール",
    "localUrl": "assets/paintings/moulin-de-la-galette.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Pierre-Auguste_Renoir%2C_Le_Moulin_de_la_Galette.jpg/960px-Pierre-Auguste_Renoir%2C_Le_Moulin_de_la_Galette.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "orange",
      "blue",
      "yellow"
    ],
    "pins": [
      {
        "x": 0.75,
        "y": 0.7651,
        "hue": "orange",
        "rgb": {
          "r": 179,
          "g": 140,
          "b": 66
        },
        "hex": "#B38C42"
      },
      {
        "x": 0.12,
        "y": 0.3758,
        "hue": "blue",
        "rgb": {
          "r": 37,
          "g": 60,
          "b": 96
        },
        "hex": "#253C60"
      },
      {
        "x": 0.73,
        "y": 0.9172,
        "hue": "yellow",
        "rgb": {
          "r": 208,
          "g": 169,
          "b": 91
        },
        "hex": "#D0A95B"
      }
    ],
    "emoji": "💃",
    "difficulty": "intermediate",
    "titleKana": "むーらん・ど・ら・ぎゃれっとのぶとうかい",
    "titleRuby": [
      "ムーラン・ド・ラ・ギャレットの",
      [
        "舞踏会",
        "ぶとうかい"
      ]
    ],
    "artistKana": "ピエール＝オーギュスト・ルノワール",
    "artistRuby": [
      "ピエール＝オーギュスト・ルノワール"
    ]
  },
  {
    "id": "composition-red-blue-yellow",
    "title": "赤・青・黄のコンポジション",
    "artist": "ピート・モンドリアン",
    "localUrl": "assets/paintings/composition-red-blue-yellow.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg/960px-Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "red",
      "cyan",
      "blue"
    ],
    "pins": [
      {
        "x": 0.4189,
        "y": 0.2533,
        "hue": "red",
        "rgb": {
          "r": 217,
          "g": 36,
          "b": 19
        },
        "hex": "#D92413"
      },
      {
        "x": 0.2027,
        "y": 0.92,
        "hue": "cyan",
        "rgb": {
          "r": 1,
          "g": 96,
          "b": 163
        },
        "hex": "#0160A3"
      },
      {
        "x": 0.0946,
        "y": 0.7867,
        "hue": "blue",
        "rgb": {
          "r": 1,
          "g": 92,
          "b": 158
        },
        "hex": "#015C9E"
      }
    ],
    "emoji": "🟥",
    "difficulty": "exclude",
    "titleKana": "あか・あお・きのこんぽじしょん",
    "titleRuby": [
      [
        "赤",
        "あか"
      ],
      "・",
      [
        "青",
        "あお"
      ],
      "・",
      [
        "黄",
        "き"
      ],
      "のコンポジション"
    ],
    "artistKana": "ピート・モンドリアン",
    "artistRuby": [
      "ピート・モンドリアン"
    ]
  },
  {
    "id": "the-swing",
    "title": "ぶらんこ",
    "artist": "ジャン＝オノレ・フラゴナール",
    "localUrl": "assets/paintings/the-swing.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Fragonard%2C_The_Swing.jpg/960px-Fragonard%2C_The_Swing.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow",
      "red",
      "orange"
    ],
    "pins": [
      {
        "x": 0.8969,
        "y": 0.9044,
        "hue": "yellow",
        "rgb": {
          "r": 159,
          "g": 140,
          "b": 91
        },
        "hex": "#9F8C5B"
      },
      {
        "x": 0.6156,
        "y": 0.6778,
        "hue": "red",
        "rgb": {
          "r": 141,
          "g": 77,
          "b": 58
        },
        "hex": "#8D4D3A"
      },
      {
        "x": 0.3983,
        "y": 0.6378,
        "hue": "orange",
        "rgb": {
          "r": 182,
          "g": 143,
          "b": 105
        },
        "hex": "#B68F69"
      }
    ],
    "emoji": "🎀",
    "difficulty": "advanced",
    "titleKana": "ぶらんこ",
    "titleRuby": [
      "ぶらんこ"
    ],
    "artistKana": "ジャン＝オノレ・フラゴナール",
    "artistRuby": [
      "ジャン＝オノレ・フラゴナール"
    ]
  },
  {
    "id": "tahitian-women",
    "title": "タヒチの女たち（浜辺にて）",
    "artist": "ポール・ゴーギャン",
    "localUrl": "assets/paintings/tahitian-women.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Paul_Gauguin_-_Deux_Tahitiennes.jpg/960px-Paul_Gauguin_-_Deux_Tahitiennes.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "cyan",
      "green",
      "blue"
    ],
    "pins": [
      {
        "x": 0.7356,
        "y": 0.7556,
        "hue": "cyan",
        "rgb": {
          "r": 13,
          "g": 81,
          "b": 119
        },
        "hex": "#0D5177"
      },
      {
        "x": 0.2098,
        "y": 0.1844,
        "hue": "green",
        "rgb": {
          "r": 119,
          "g": 132,
          "b": 68
        },
        "hex": "#778444"
      },
      {
        "x": 0.5115,
        "y": 0.7822,
        "hue": "blue",
        "rgb": {
          "r": 21,
          "g": 37,
          "b": 73
        },
        "hex": "#152549"
      }
    ],
    "emoji": "🌺",
    "difficulty": "intermediate",
    "titleKana": "たひちのおんなたち（はまべにて）",
    "titleRuby": [
      "タヒチの",
      [
        "女",
        "おんな"
      ],
      "たち（",
      [
        "浜辺",
        "はまべ"
      ],
      "にて）"
    ],
    "artistKana": "ポール・ゴーギャン",
    "artistRuby": [
      "ポール・ゴーギャン"
    ]
  },
  {
    "id": "san-giorgio-dusk",
    "title": "サン＝ジョルジョ・マッジョーレの夕暮れ",
    "artist": "クロード・モネ",
    "localUrl": "assets/paintings/san-giorgio-dusk.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Claude_Monet%2C_Saint-Georges_majeur_au_cr%C3%A9puscule.jpg/960px-Claude_Monet%2C_Saint-Georges_majeur_au_cr%C3%A9puscule.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "purple",
      "cyan",
      "green"
    ],
    "pins": [
      {
        "x": 0.1667,
        "y": 0.3615,
        "hue": "purple",
        "rgb": {
          "r": 92,
          "g": 37,
          "b": 62
        },
        "hex": "#5C253E"
      },
      {
        "x": 0.9233,
        "y": 0.0775,
        "hue": "cyan",
        "rgb": {
          "r": 87,
          "g": 135,
          "b": 165
        },
        "hex": "#5787A5"
      },
      {
        "x": 0.2767,
        "y": 0.108,
        "hue": "green",
        "rgb": {
          "r": 168,
          "g": 179,
          "b": 129
        },
        "hex": "#A8B381"
      }
    ],
    "emoji": "🌇",
    "difficulty": "intermediate",
    "titleKana": "さん＝じょるじょ・まっじょーれのゆうぐれ",
    "titleRuby": [
      "サン＝ジョルジョ・マッジョーレの",
      [
        "夕暮",
        "ゆうぐ"
      ],
      "れ"
    ],
    "artistKana": "クロード・モネ",
    "artistRuby": [
      "クロード・モネ"
    ]
  },
  {
    "id": "mucha-dance",
    "title": "四芸術：ダンス",
    "artist": "アルフォンス・ミュシャ",
    "localUrl": "assets/paintings/mucha-dance.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Alfons_Mucha_-_1898_-_Dance.jpg/960px-Alfons_Mucha_-_1898_-_Dance.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "red",
      "orange"
    ],
    "pins": [
      {
        "x": 0.5776,
        "y": 0.3822,
        "hue": "red",
        "rgb": {
          "r": 205,
          "g": 88,
          "b": 62
        },
        "hex": "#CD583E"
      },
      {
        "x": 0.361,
        "y": 0.1689,
        "hue": "orange",
        "rgb": {
          "r": 195,
          "g": 99,
          "b": 63
        },
        "hex": "#C3633F"
      },
      {
        "x": 0.3249,
        "y": 0.5578,
        "hue": "red",
        "rgb": {
          "r": 191,
          "g": 70,
          "b": 47
        },
        "hex": "#BF462F"
      }
    ],
    "emoji": "✨",
    "difficulty": "advanced",
    "titleKana": "よんげいじゅつ：だんす",
    "titleRuby": [
      [
        "四芸術",
        "よんげいじゅつ"
      ],
      "：ダンス"
    ],
    "artistKana": "アルフォンス・ミュシャ",
    "artistRuby": [
      "アルフォンス・ミュシャ"
    ]
  },
  {
    "id": "water-lily-pond-1899",
    "title": "睡蓮の池、緑のハーモニー（1899）",
    "artist": "クロード・モネ",
    "localUrl": "assets/paintings/water-lily-pond-1899.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Claude_Monet%2C_The_Water-Lily_Pond_%28National_Gallery%2C_London%29.jpg/960px-Claude_Monet%2C_The_Water-Lily_Pond_%28National_Gallery%2C_London%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "green",
      "yellow"
    ],
    "pins": [
      {
        "x": 0.9116,
        "y": 0.4067,
        "hue": "green",
        "rgb": {
          "r": 125,
          "g": 139,
          "b": 91
        },
        "hex": "#7D8B5B"
      },
      {
        "x": 0.1681,
        "y": 0.4267,
        "hue": "green",
        "rgb": {
          "r": 62,
          "g": 110,
          "b": 82
        },
        "hex": "#3E6E52"
      },
      {
        "x": 0.75,
        "y": 0.08,
        "hue": "yellow",
        "rgb": {
          "r": 142,
          "g": 146,
          "b": 92
        },
        "hex": "#8E925C"
      }
    ],
    "emoji": "🌿",
    "difficulty": "intermediate",
    "titleKana": "すいれんのいけ、みどりのはーもにー（1899）",
    "titleRuby": [
      [
        "睡蓮",
        "すいれん"
      ],
      "の",
      [
        "池",
        "いけ"
      ],
      "、",
      [
        "緑",
        "みどり"
      ],
      "のハーモニー（1899）"
    ],
    "artistKana": "クロード・モネ",
    "artistRuby": [
      "クロード・モネ"
    ]
  },
  {
    "id": "poppy-field",
    "title": "ひなげし（コクリコ）",
    "artist": "クロード・モネ",
    "localUrl": "assets/paintings/poppy-field.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Claude_Monet_-_Poppy_Field_-_Google_Art_Project.jpg/960px-Claude_Monet_-_Poppy_Field_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "orange",
      "yellow"
    ],
    "pins": [
      {
        "x": 0.6,
        "y": 0.94,
        "hue": "orange",
        "rgb": {
          "r": 168,
          "g": 99,
          "b": 60
        },
        "hex": "#A8633C"
      },
      {
        "x": 0.1119,
        "y": 0.6667,
        "hue": "orange",
        "rgb": {
          "r": 180,
          "g": 110,
          "b": 73
        },
        "hex": "#B46E49"
      },
      {
        "x": 0.5797,
        "y": 0.5867,
        "hue": "yellow",
        "rgb": {
          "r": 168,
          "g": 171,
          "b": 109
        },
        "hex": "#A8AB6D"
      }
    ],
    "emoji": "🌷",
    "difficulty": "beginner",
    "titleKana": "ひなげし（こくりこ）",
    "titleRuby": [
      "ひなげし（コクリコ）"
    ],
    "artistKana": "クロード・モネ",
    "artistRuby": [
      "クロード・モネ"
    ]
  },
  {
    "id": "ophelia",
    "title": "オフィーリア",
    "artist": "ジョン・エヴァレット・ミレー",
    "localUrl": "assets/paintings/ophelia.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/John_Everett_Millais_-_Ophelia_-_Google_Art_Project.jpg/960px-John_Everett_Millais_-_Ophelia_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "green",
      "orange",
      "yellow"
    ],
    "pins": [
      {
        "x": 0.695,
        "y": 0.875,
        "hue": "green",
        "rgb": {
          "r": 94,
          "g": 121,
          "b": 15
        },
        "hex": "#5E790F"
      },
      {
        "x": 0.265,
        "y": 0.6103,
        "hue": "orange",
        "rgb": {
          "r": 219,
          "g": 181,
          "b": 139
        },
        "hex": "#DBB58B"
      },
      {
        "x": 0.305,
        "y": 0.8015,
        "hue": "yellow",
        "rgb": {
          "r": 95,
          "g": 87,
          "b": 12
        },
        "hex": "#5F570C"
      }
    ],
    "emoji": "🥀",
    "difficulty": "advanced",
    "titleKana": "おふぃーりあ",
    "titleRuby": [
      "オフィーリア"
    ],
    "artistKana": "ジョン・エヴァレット・ミレー",
    "artistRuby": [
      "ジョン・エヴァレット・ミレー"
    ]
  },
  {
    "id": "the-dream",
    "title": "夢",
    "artist": "アンリ・ルソー",
    "localUrl": "assets/paintings/the-dream.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Henri_Rousseau_-_Le_R%C3%AAve_-_Google_Art_Project.jpg/960px-Henri_Rousseau_-_Le_R%C3%AAve_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "cyan",
      "red",
      "orange"
    ],
    "pins": [
      {
        "x": 0.115,
        "y": 0.4181,
        "hue": "cyan",
        "rgb": {
          "r": 14,
          "g": 86,
          "b": 110
        },
        "hex": "#0E566E"
      },
      {
        "x": 0.625,
        "y": 0.4914,
        "hue": "red",
        "rgb": {
          "r": 93,
          "g": 37,
          "b": 27
        },
        "hex": "#5D251B"
      },
      {
        "x": 0.165,
        "y": 0.5941,
        "hue": "orange",
        "rgb": {
          "r": 169,
          "g": 136,
          "b": 76
        },
        "hex": "#A9884C"
      }
    ],
    "emoji": "🦁",
    "difficulty": "advanced",
    "titleKana": "ゆめ",
    "titleRuby": [
      [
        "夢",
        "ゆめ"
      ]
    ],
    "artistKana": "アンリ・ルソー",
    "artistRuby": [
      "アンリ・ルソー"
    ]
  },
  {
    "id": "van-gogh-self-portrait",
    "title": "自画像（1889年・オルセー美術館）",
    "artist": "フィンセント・ファン・ゴッホ",
    "localUrl": "assets/paintings/van-gogh-self-portrait.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Self-Portrait_%28Van_Gogh_September_1889%29.jpg/960px-Self-Portrait_%28Van_Gogh_September_1889%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "cyan",
      "green",
      "blue"
    ],
    "pins": [
      {
        "x": 0.9278,
        "y": 0.4778,
        "hue": "cyan",
        "rgb": {
          "r": 131,
          "g": 177,
          "b": 209
        },
        "hex": "#83B1D1"
      },
      {
        "x": 0.369,
        "y": 0.3867,
        "hue": "green",
        "rgb": {
          "r": 155,
          "g": 165,
          "b": 116
        },
        "hex": "#9BA574"
      },
      {
        "x": 0.738,
        "y": 0.88,
        "hue": "blue",
        "rgb": {
          "r": 40,
          "g": 91,
          "b": 128
        },
        "hex": "#285B80"
      }
    ],
    "emoji": "🎨",
    "difficulty": "beginner",
    "titleKana": "じがぞう（1889ねん・おるせーびじゅつかん）",
    "titleRuby": [
      [
        "自画像",
        "じがぞう"
      ],
      "（1889",
      [
        "年",
        "ねん"
      ],
      "・オルセー",
      [
        "美術館",
        "びじゅつかん"
      ],
      "）"
    ],
    "artistKana": "フィンセント・ファン・ゴッホ",
    "artistRuby": [
      "フィンセント・ファン・ゴッホ"
    ]
  },
  {
    "id": "almond-blossom",
    "title": "アーモンドの花",
    "artist": "フィンセント・ファン・ゴッホ",
    "localUrl": "assets/paintings/almond-blossom.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Vincent_van_Gogh_-_Almond_blossom_-_Google_Art_Project.jpg/960px-Vincent_van_Gogh_-_Almond_blossom_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow"
    ],
    "pins": [
      {
        "x": 0.1895,
        "y": 0.8133,
        "hue": "yellow",
        "rgb": {
          "r": 191,
          "g": 187,
          "b": 138
        },
        "hex": "#BFBB8A"
      },
      {
        "x": 0.5982,
        "y": 0.2733,
        "hue": "yellow",
        "rgb": {
          "r": 184,
          "g": 185,
          "b": 136
        },
        "hex": "#B8B988"
      }
    ],
    "emoji": "🌼",
    "difficulty": "beginner",
    "titleKana": "あーもんどのはな",
    "titleRuby": [
      "アーモンドの",
      [
        "花",
        "はな"
      ]
    ],
    "artistKana": "フィンセント・ファン・ゴッホ",
    "artistRuby": [
      "フィンセント・ファン・ゴッホ"
    ]
  },
  {
    "id": "starry-night-rhone",
    "title": "ローヌ川の星月夜",
    "artist": "フィンセント・ファン・ゴッホ",
    "localUrl": "assets/paintings/starry-night-rhone.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Starry_Night_Over_the_Rhone.jpg/960px-Starry_Night_Over_the_Rhone.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "cyan",
      "blue"
    ],
    "pins": [
      {
        "x": 0.4441,
        "y": 0.36,
        "hue": "cyan",
        "rgb": {
          "r": 39,
          "g": 103,
          "b": 147
        },
        "hex": "#276793"
      },
      {
        "x": 0.2478,
        "y": 0.28,
        "hue": "blue",
        "rgb": {
          "r": 60,
          "g": 124,
          "b": 190
        },
        "hex": "#3C7CBE"
      },
      {
        "x": 0.8985,
        "y": 0.32,
        "hue": "blue",
        "rgb": {
          "r": 8,
          "g": 66,
          "b": 114
        },
        "hex": "#084272"
      }
    ],
    "emoji": "🌠",
    "difficulty": "intermediate",
    "titleKana": "ろーぬがわのほしづきよ",
    "titleRuby": [
      "ローヌ",
      [
        "川",
        "がわ"
      ],
      "の",
      [
        "星月夜",
        "ほしづきよ"
      ]
    ],
    "artistKana": "フィンセント・ファン・ゴッホ",
    "artistRuby": [
      "フィンセント・ファン・ゴッホ"
    ]
  },
  {
    "id": "woman-with-parasol",
    "title": "日傘をさす女",
    "artist": "クロード・モネ",
    "localUrl": "assets/paintings/woman-with-parasol.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Claude_Monet_-_Woman_with_a_Parasol_-_Madame_Monet_and_Her_Son_-_Google_Art_Project.jpg/960px-Claude_Monet_-_Woman_with_a_Parasol_-_Madame_Monet_and_Her_Son_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "green",
      "blue"
    ],
    "pins": [
      {
        "x": 0.8343,
        "y": 0.0778,
        "hue": "blue",
        "rgb": {
          "r": 94,
          "g": 132,
          "b": 169
        },
        "hex": "#5E84A9"
      },
      {
        "x": 0.9088,
        "y": 0.8378,
        "hue": "green",
        "rgb": {
          "r": 90,
          "g": 104,
          "b": 44
        },
        "hex": "#5A682C"
      },
      {
        "x": 0.7265,
        "y": 0.1578,
        "hue": "blue",
        "rgb": {
          "r": 96,
          "g": 136,
          "b": 173
        },
        "hex": "#6088AD"
      }
    ],
    "emoji": "☂️",
    "difficulty": "intermediate",
    "titleKana": "ひがさをさすおんな",
    "titleRuby": [
      [
        "日傘",
        "ひがさ"
      ],
      "をさす",
      [
        "女",
        "おんな"
      ]
    ],
    "artistKana": "クロード・モネ",
    "artistRuby": [
      "クロード・モネ"
    ]
  },
  {
    "id": "blue-dancers",
    "title": "青い踊り子たち",
    "artist": "エドガー・ドガ",
    "localUrl": "assets/paintings/blue-dancers.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Edgar_Degas_-_Blue_Dancers_%281898_Pushkin_Museum%29.jpg/960px-Edgar_Degas_-_Blue_Dancers_%281898_Pushkin_Museum%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "cyan",
      "green",
      "blue"
    ],
    "pins": [
      {
        "x": 0.8122,
        "y": 0.08,
        "hue": "cyan",
        "rgb": {
          "r": 33,
          "g": 104,
          "b": 153
        },
        "hex": "#216899"
      },
      {
        "x": 0.2227,
        "y": 0.1067,
        "hue": "green",
        "rgb": {
          "r": 121,
          "g": 135,
          "b": 59
        },
        "hex": "#79873B"
      },
      {
        "x": 0.5371,
        "y": 0.76,
        "hue": "blue",
        "rgb": {
          "r": 39,
          "g": 80,
          "b": 182
        },
        "hex": "#2750B6"
      }
    ],
    "emoji": "🩰",
    "difficulty": "intermediate",
    "titleKana": "あおいおどりこたち",
    "titleRuby": [
      [
        "青",
        "あお"
      ],
      "い",
      [
        "踊",
        "おど"
      ],
      "り",
      [
        "子",
        "こ"
      ],
      "たち"
    ],
    "artistKana": "エドガー・ドガ",
    "artistRuby": [
      "エドガー・ドガ"
    ]
  },
  {
    "id": "grande-odalisque",
    "title": "グランド・オダリスク",
    "artist": "ジャン＝オーギュスト・ドミニク・アングル",
    "localUrl": "assets/paintings/grande-odalisque.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Jean_Auguste_Dominique_Ingres%2C_La_Grande_Odalisque%2C_1814.jpg/960px-Jean_Auguste_Dominique_Ingres%2C_La_Grande_Odalisque%2C_1814.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "cyan",
      "green",
      "yellow"
    ],
    "pins": [
      {
        "x": 0.695,
        "y": 0.9072,
        "hue": "cyan",
        "rgb": {
          "r": 39,
          "g": 116,
          "b": 133
        },
        "hex": "#277485"
      },
      {
        "x": 0.0567,
        "y": 0.7216,
        "hue": "green",
        "rgb": {
          "r": 133,
          "g": 147,
          "b": 91
        },
        "hex": "#85935B"
      },
      {
        "x": 0.0767,
        "y": 0.9371,
        "hue": "yellow",
        "rgb": {
          "r": 204,
          "g": 150,
          "b": 36
        },
        "hex": "#CC9624"
      }
    ],
    "emoji": "🦚",
    "difficulty": "advanced",
    "titleKana": "ぐらんど・おだりすく",
    "titleRuby": [
      "グランド・オダリスク"
    ],
    "artistKana": "ジャン＝オーギュスト・ドミニク・アングル",
    "artistRuby": [
      "ジャン＝オーギュスト・ドミニク・アングル"
    ]
  },
  {
    "id": "blue-horse-i",
    "title": "青い馬 I",
    "artist": "フランツ・マルク",
    "localUrl": "assets/paintings/blue-horse-i.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Marc%2C_Franz_-_Blue_Horse_I_-_Google_Art_Project.jpg/960px-Marc%2C_Franz_-_Blue_Horse_I_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "purple",
      "cyan",
      "green"
    ],
    "pins": [
      {
        "x": 0.6855,
        "y": 0.58,
        "hue": "purple",
        "rgb": {
          "r": 142,
          "g": 72,
          "b": 93
        },
        "hex": "#8E485D"
      },
      {
        "x": 0.8991,
        "y": 0.1667,
        "hue": "cyan",
        "rgb": {
          "r": 25,
          "g": 125,
          "b": 193
        },
        "hex": "#197DC1"
      },
      {
        "x": 0.3294,
        "y": 0.8867,
        "hue": "green",
        "rgb": {
          "r": 10,
          "g": 121,
          "b": 66
        },
        "hex": "#0A7942"
      }
    ],
    "emoji": "🐴",
    "difficulty": "exclude",
    "titleKana": "あおいうま I",
    "titleRuby": [
      [
        "青",
        "あお"
      ],
      "い",
      [
        "馬",
        "うま"
      ],
      " I"
    ],
    "artistKana": "フランツ・マルク",
    "artistRuby": [
      "フランツ・マルク"
    ]
  },
  {
    "id": "irene-cahen-danvers",
    "title": "イレーヌ・カーン・ダンヴェール嬢",
    "artist": "ピエール＝オーギュスト・ルノワール",
    "localUrl": "assets/paintings/irene-cahen-danvers.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Pierre-Auguste_Renoir%2C_1880%2C_Portrait_of_Mademoiselle_Ir%C3%A8ne_Cahen_d%27Anvers%2C_Sammlung_E.G._B%C3%BChrle.jpg/960px-Pierre-Auguste_Renoir%2C_1880%2C_Portrait_of_Mademoiselle_Ir%C3%A8ne_Cahen_d%27Anvers%2C_Sammlung_E.G._B%C3%BChrle.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "red",
      "orange",
      "yellow"
    ],
    "pins": [
      {
        "x": 0.8342,
        "y": 0.72,
        "hue": "red",
        "rgb": {
          "r": 102,
          "g": 47,
          "b": 30
        },
        "hex": "#662F1E"
      },
      {
        "x": 0.4652,
        "y": 0.2,
        "hue": "orange",
        "rgb": {
          "r": 164,
          "g": 114,
          "b": 62
        },
        "hex": "#A4723E"
      },
      {
        "x": 0.5455,
        "y": 0.72,
        "hue": "yellow",
        "rgb": {
          "r": 164,
          "g": 143,
          "b": 95
        },
        "hex": "#A48F5F"
      }
    ],
    "emoji": "👒",
    "difficulty": "intermediate",
    "titleKana": "いれーぬ・かーん・だんゔぇーるじょう",
    "titleRuby": [
      "イレーヌ・カーン・ダンヴェール",
      [
        "嬢",
        "じょう"
      ]
    ],
    "artistKana": "ピエール＝オーギュスト・ルノワール",
    "artistRuby": [
      "ピエール＝オーギュスト・ルノワール"
    ]
  },
  {
    "id": "red-fuji",
    "title": "富嶽三十六景 凱風快晴（赤富士）",
    "artist": "葛飾北斎",
    "localUrl": "assets/paintings/red-fuji.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Hokusai-Red-Fuji.jpg/960px-Hokusai-Red-Fuji.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "blue",
      "red",
      "orange"
    ],
    "pins": [
      {
        "x": 0.8133,
        "y": 0.1531,
        "hue": "blue",
        "rgb": {
          "r": 20,
          "g": 51,
          "b": 103
        },
        "hex": "#143367"
      },
      {
        "x": 0.5133,
        "y": 0.5679,
        "hue": "red",
        "rgb": {
          "r": 206,
          "g": 66,
          "b": 47
        },
        "hex": "#CE422F"
      },
      {
        "x": 0.6833,
        "y": 0.8049,
        "hue": "orange",
        "rgb": {
          "r": 172,
          "g": 94,
          "b": 68
        },
        "hex": "#AC5E44"
      }
    ],
    "emoji": "🌋",
    "difficulty": "beginner",
    "titleKana": "ふがくさんじゅうろっけい がいふうかいせい（あかふじ）",
    "titleRuby": [
      [
        "富嶽三十六景",
        "ふがくさんじゅうろっけい"
      ],
      " ",
      [
        "凱風快晴",
        "がいふうかいせい"
      ],
      "（",
      [
        "赤富士",
        "あかふじ"
      ],
      "）"
    ],
    "artistKana": "かつしかほくさい",
    "artistRuby": [
      [
        "葛飾北斎",
        "かつしかほくさい"
      ]
    ]
  },
  {
    "id": "composition-viii",
    "title": "コンポジション VIII",
    "artist": "ワシリー・カンディンスキー",
    "localUrl": "assets/paintings/composition-viii.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Kandinsky_-_Composition_8%2C_July_1923.jpg/960px-Kandinsky_-_Composition_8%2C_July_1923.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "yellow",
      "green",
      "red"
    ],
    "pins": [
      {
        "x": 0.63,
        "y": 0.1419,
        "hue": "yellow",
        "rgb": {
          "r": 204,
          "g": 171,
          "b": 81
        },
        "hex": "#CCAB51"
      },
      {
        "x": 0.2783,
        "y": 0.5744,
        "hue": "green",
        "rgb": {
          "r": 84,
          "g": 92,
          "b": 45
        },
        "hex": "#545C2D"
      },
      {
        "x": 0.2083,
        "y": 0.341,
        "hue": "red",
        "rgb": {
          "r": 168,
          "g": 50,
          "b": 41
        },
        "hex": "#A83229"
      }
    ],
    "emoji": "🔺",
    "difficulty": "advanced",
    "titleKana": "こんぽじしょん VIII",
    "titleRuby": [
      "コンポジション VIII"
    ],
    "artistKana": "ワシリー・カンディンスキー",
    "artistRuby": [
      "ワシリー・カンディンスキー"
    ]
  },
  {
    "id": "plum-estate-kameido",
    "title": "名所江戸百景 亀戸梅屋舗",
    "artist": "歌川広重",
    "localUrl": "assets/paintings/plum-estate-kameido.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Ando_Hiroshige_-_Plum_Garden%2C_Kameido_-_Google_Art_Project.jpg/960px-Ando_Hiroshige_-_Plum_Garden%2C_Kameido_-_Google_Art_Project.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "green",
      "red",
      "orange"
    ],
    "pins": [
      {
        "x": 0.8632,
        "y": 0.9356,
        "hue": "green",
        "rgb": {
          "r": 60,
          "g": 132,
          "b": 103
        },
        "hex": "#3C8467"
      },
      {
        "x": 0.4332,
        "y": 0.1356,
        "hue": "red",
        "rgb": {
          "r": 237,
          "g": 149,
          "b": 128
        },
        "hex": "#ED9580"
      },
      {
        "x": 0.1987,
        "y": 0.3089,
        "hue": "orange",
        "rgb": {
          "r": 240,
          "g": 161,
          "b": 134
        },
        "hex": "#F0A186"
      }
    ],
    "emoji": "💮",
    "difficulty": "advanced",
    "titleKana": "めいしょえどひゃっけい かめいどうめやしき",
    "titleRuby": [
      [
        "名所江戸百景",
        "めいしょえどひゃっけい"
      ],
      " ",
      [
        "亀戸梅屋舗",
        "かめいどうめやしき"
      ]
    ],
    "artistKana": "うたがわひろしげ",
    "artistRuby": [
      [
        "歌川広重",
        "うたがわひろしげ"
      ]
    ]
  },
  {
    "id": "sudden-shower-ohashi",
    "title": "名所江戸百景 大はしあたけの夕立",
    "artist": "歌川広重",
    "localUrl": "assets/paintings/sudden-shower-ohashi.jpg",
    "remoteUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Hiroshige%2C_Sudden_shower_over_Shin-%C5%8Chashi_bridge_and_Atake%2C_1857.jpg/960px-Hiroshige%2C_Sudden_shower_over_Shin-%C5%8Chashi_bridge_and_Atake%2C_1857.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "hues": [
      "blue",
      "orange",
      "red"
    ],
    "pins": [
      {
        "x": 0.7508,
        "y": 0.9222,
        "hue": "blue",
        "rgb": {
          "r": 17,
          "g": 47,
          "b": 89
        },
        "hex": "#112F59"
      },
      {
        "x": 0.7643,
        "y": 0.14,
        "hue": "orange",
        "rgb": {
          "r": 218,
          "g": 175,
          "b": 92
        },
        "hex": "#DAAF5C"
      },
      {
        "x": 0.9091,
        "y": 0.12,
        "hue": "red",
        "rgb": {
          "r": 144,
          "g": 28,
          "b": 20
        },
        "hex": "#901C14"
      }
    ],
    "emoji": "☔",
    "difficulty": "advanced",
    "titleKana": "めいしょえどひゃっけい おおはしあたけのゆうだち",
    "titleRuby": [
      [
        "名所江戸百景",
        "めいしょえどひゃっけい"
      ],
      " ",
      [
        "大",
        "おお"
      ],
      "はしあたけの",
      [
        "夕立",
        "ゆうだち"
      ]
    ],
    "artistKana": "うたがわひろしげ",
    "artistRuby": [
      [
        "歌川広重",
        "うたがわひろしげ"
      ]
    ]
  }
];

  const paintingCache = new Map();

  function loadImageElement(url, useCors) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (useCors) {
        img.crossOrigin = "anonymous";
      }
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load painting: ${url}`));
      img.src = url;
    });
  }

  async function fetchPaintingWithFallback(painting) {
    try {
      return await loadImageElement(painting.localUrl, false);
    } catch (_localErr) {
      if (painting.remoteUrl) {
        return await loadImageElement(painting.remoteUrl, true);
      }
      throw _localErr;
    }
  }

  function loadPaintingImage(painting) {
    if (paintingCache.has(painting.id)) {
      return paintingCache.get(painting.id);
    }
    const promise = fetchPaintingWithFallback(painting).catch((err) => {
      paintingCache.delete(painting.id);
      throw err;
    });
    paintingCache.set(painting.id, promise);
    return promise;
  }

  function rgbToOklab(r, g, b) {
    const toLinear = (c) => {
      const v = c / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    const lr = toLinear(r);
    const lg = toLinear(g);
    const lb = toLinear(b);

    const l = Math.cbrt(
      0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb
    );
    const m = Math.cbrt(
      0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb
    );
    const s = Math.cbrt(
      0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb
    );

    return {
      L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    };
  }

  function oklabToLinearSrgb(L, a, b) {
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    const l = l_ * l_ * l_;
    const m = m_ * m_ * m_;
    const s = s_ * s_ * s_;
    return {
      r: +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      b: -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
    };
  }

  function linearChannelToSrgbByte(v) {
    const clamped = Math.min(1, Math.max(0, v));
    const srgb =
      clamped <= 0.0031308
        ? 12.92 * clamped
        : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
    return Math.min(255, Math.max(0, Math.round(srgb * 255)));
  }

  function isLinearInGamut(lin) {
    return (
      lin.r >= 0 &&
      lin.r <= 1 &&
      lin.g >= 0 &&
      lin.g <= 1 &&
      lin.b >= 0 &&
      lin.b <= 1
    );
  }

  function rgbToHexUpper(rgb) {
    const h = (n) =>
      Math.min(255, Math.max(0, Math.round(n)))
        .toString(16)
        .padStart(2, "0")
        .toUpperCase();
    return `#${h(rgb.r)}${h(rgb.g)}${h(rgb.b)}`;
  }

  function generateHue16Palette(targetRgb, rng = Math.random) {
    const lab = rgbToOklab(targetRgb.r, targetRgb.g, targetRgb.b);
    const Lt = lab.L;
    const Ct = Math.hypot(lab.a, lab.b);
    const Ht = Math.atan2(lab.b, lab.a);
    const stepRad = Math.PI / 8;

    const items = [];
    for (let k = 0; k < 16; k++) {
      if (k === 0) {
        const rgb = {
          r: Math.round(targetRgb.r),
          g: Math.round(targetRgb.g),
          b: Math.round(targetRgb.b),
        };
        items.push({ k: 0, rgb, hex: rgbToHexUpper(rgb) });
        continue;
      }

      const Hk = Ht + k * stepRad;
      const cosH = Math.cos(Hk);
      const sinH = Math.sin(Hk);
      let lin = oklabToLinearSrgb(Lt, Ct * cosH, Ct * sinH);

      if (!isLinearInGamut(lin)) {
        let lo = 0;
        let hi = Ct;
        let bestLin = oklabToLinearSrgb(Lt, 0, 0);
        for (let iter = 0; iter < 16; iter++) {
          const mid = (lo + hi) * 0.5;
          const testLin = oklabToLinearSrgb(Lt, mid * cosH, mid * sinH);
          if (isLinearInGamut(testLin)) {
            lo = mid;
            bestLin = testLin;
          } else {
            hi = mid;
          }
        }
        lin = bestLin;
      }

      const rgb = {
        r: linearChannelToSrgbByte(lin.r),
        g: linearChannelToSrgbByte(lin.g),
        b: linearChannelToSrgbByte(lin.b),
      };
      items.push({ k, rgb, hex: rgbToHexUpper(rgb) });
    }

    return shuffleFisherYates(items, rng);
  }

  function isValidTargetColor(r, g, b) {
    const lab = rgbToOklab(r, g, b);
    const C = Math.hypot(lab.a, lab.b);
    return C >= 0.065 && lab.L >= 0.22 && lab.L <= 0.90;
  }

  function classifyHue(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const mx = Math.max(rn, gn, bn);
    const mn = Math.min(rn, gn, bn);
    const df = mx - mn;

    let h = 0;
    if (df !== 0) {
      if (mx === rn) {
        h = (60 * ((gn - bn) / df) + 360) % 360;
      } else if (mx === gn) {
        h = (60 * ((bn - rn) / df) + 120) % 360;
      } else {
        h = (60 * ((rn - gn) / df) + 240) % 360;
      }
    }

    if (h < 15 || h >= 345) return "red";
    if (h < 40) return "orange";
    if (h < 70) return "yellow";
    if (h < 165) return "green";
    if (h < 205) return "cyan";
    if (h < 260) return "blue";
    return "purple";
  }

  function shuffleFisherYates(items, rng = Math.random) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const arr = Array.isArray(items) ? items.slice() : [];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  const DIFFICULTY_ORDER = ["beginner", "intermediate", "advanced"];

  function srgbToLinear(u) {
    const x = u / 255;
    return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  }

  function rgbToLab(r, g, b) {
    const lr = srgbToLinear(r);
    const lg = srgbToLinear(g);
    const lb = srgbToLinear(b);
    const x = (0.4124564 * lr + 0.3575761 * lg + 0.1804375 * lb) / 0.95047;
    const y = (0.2126729 * lr + 0.7151522 * lg + 0.0721750 * lb) / 1.00000;
    const z = (0.0193339 * lr + 0.1191920 * lg + 0.9503041 * lb) / 1.08883;
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const fx = f(x);
    const fy = f(y);
    const fz = f(z);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  }

  function ciede2000(lab1, lab2) {
    const [L1, a1, b1] = lab1;
    const [L2, a2, b2] = lab2;
    const avgL = (L1 + L2) / 2;
    const C1 = Math.hypot(a1, b1);
    const C2 = Math.hypot(a2, b2);
    const avgC = (C1 + C2) / 2;
    const powC7 = Math.pow(avgC, 7);
    const G = 0.5 * (1 - Math.sqrt(powC7 / (powC7 + 6103515625)));
    const a1p = (1 + G) * a1;
    const a2p = (1 + G) * a2;
    const C1p = Math.hypot(a1p, b1);
    const C2p = Math.hypot(a2p, b2);
    const avgCp = (C1p + C2p) / 2;
    const hueDeg = (a, b) => {
      if (a === 0 && b === 0) return 0;
      const h = (Math.atan2(b, a) * 180) / Math.PI;
      return h < 0 ? h + 360 : h;
    };
    const h1p = hueDeg(a1p, b1);
    const h2p = hueDeg(a2p, b2);
    const dLp = L2 - L1;
    const dCp = C2p - C1p;
    let dhp = 0;
    if (C1p * C2p !== 0) {
      const dh = h2p - h1p;
      if (Math.abs(dh) <= 180) dhp = dh;
      else if (dh > 180) dhp = dh - 360;
      else dhp = dh + 360;
    }
    const dHp =
      2 * Math.sqrt(C1p * C2p) * Math.sin(((dhp / 2) * Math.PI) / 180);
    let avgHp = h1p + h2p;
    if (C1p * C2p !== 0) {
      if (Math.abs(h1p - h2p) <= 180) avgHp = (h1p + h2p) / 2;
      else if (h1p + h2p < 360) avgHp = (h1p + h2p + 360) / 2;
      else avgHp = (h1p + h2p - 360) / 2;
    }
    const rad = (deg) => (deg * Math.PI) / 180;
    const T =
      1 -
      0.17 * Math.cos(rad(avgHp - 30)) +
      0.24 * Math.cos(rad(2 * avgHp)) +
      0.32 * Math.cos(rad(3 * avgHp + 6)) -
      0.20 * Math.cos(rad(4 * avgHp - 63));
    const dL50 = avgL - 50;
    const SL = 1 + (0.015 * dL50 * dL50) / Math.sqrt(20 + dL50 * dL50);
    const SC = 1 + 0.045 * avgCp;
    const SH = 1 + 0.015 * avgCp * T;
    const dTheta = 30 * Math.exp(-Math.pow((avgHp - 275) / 25, 2));
    const powCp7 = Math.pow(avgCp, 7);
    const RC = 2 * Math.sqrt(powCp7 / (powCp7 + 6103515625));
    const RT = -RC * Math.sin(rad(2 * dTheta));
    return Math.sqrt(
      Math.pow(dLp / SL, 2) +
        Math.pow(dCp / SC, 2) +
        Math.pow(dHp / SH, 2) +
        RT * (dCp / SC) * (dHp / SH)
    );
  }

  function oklabDeltaE(rgb1, rgb2) {
    const o1 = rgbToOklab(rgb1.r, rgb1.g, rgb1.b);
    const o2 = rgbToOklab(rgb2.r, rgb2.g, rgb2.b);
    return Math.hypot(o1.L - o2.L, o1.a - o2.a, o1.b - o2.b);
  }

  function isHueConcentrated(labList) {
    const hues = [];
    for (const lab of Array.isArray(labList) ? labList : []) {
      if (!Array.isArray(lab) || lab.length < 3) continue;
      if (Math.hypot(lab[1], lab[2]) >= 15) {
        const h = ((Math.atan2(lab[2], lab[1]) * 180) / Math.PI + 360) % 360;
        hues.push(h);
      }
    }
    if (hues.length < 8) return false;
    hues.sort((x, y) => x - y);
    const ext = hues.concat(hues.map((h) => h + 360));
    let j = 0;
    for (let i = 0; i < hues.length; i++) {
      while (j < ext.length && ext[j] - ext[i] <= 45) j++;
      if (j - i >= 8) return true;
    }
    return false;
  }

  const TOTAL_ROUNDS = 5;
  // true: 全50作品からランダム出題 / false: difficulty === "exclude" の2作品を除外
  const INCLUDE_EXCLUDED = true;

  function getUniquePaintingPool(paintings = PAINTINGS) {
    const byId = new Map();
    for (const item of Array.isArray(paintings) ? paintings : []) {
      if (!item || !item.id) continue;
      if (!INCLUDE_EXCLUDED && item.difficulty === "exclude") continue;
      const pid = String(item.id).trim();
      if (!byId.has(pid) && Array.isArray(item.pins) && item.pins.length > 0) {
        const safeDiff = DIFFICULTY_ORDER.includes(item.difficulty)
          ? item.difficulty
          : "beginner";
        byId.set(pid, { ...item, id: pid, difficulty: safeDiff });
      }
    }
    return Array.from(byId.values());
  }

  function collectRecentIds(recentByDiff) {
    const recentSet = new Set();
    if (Array.isArray(recentByDiff)) {
      for (const raw of recentByDiff) {
        const pid = String(raw || "").trim();
        if (pid) recentSet.add(pid);
      }
      return recentSet;
    }
    if (recentByDiff && typeof recentByDiff === "object") {
      for (const arr of Object.values(recentByDiff)) {
        if (!Array.isArray(arr)) continue;
        for (const raw of arr) {
          const pid = String(raw || "").trim();
          if (pid) recentSet.add(pid);
        }
      }
    }
    return recentSet;
  }

  function createPaintingGameSession(options = {}) {
    const rng = typeof options.rng === "function" ? options.rng : Math.random;
    const pool = getUniquePaintingPool(options.pool || PAINTINGS);
    const recentSet = collectRecentIds(options.recentByDiff);

    const fresh = shuffleFisherYates(
      pool.filter((p) => !recentSet.has(p.id)),
      rng
    );
    const recent = shuffleFisherYates(
      pool.filter((p) => recentSet.has(p.id)),
      rng
    );
    const selected = [...fresh, ...recent].slice(0, TOTAL_ROUNDS);

    // 5問でなるべく色相が被りにくいようにピンを選定
    const usedHues = [];
    const rounds = selected.map((painting) => {
      const pins = Array.isArray(painting.pins) ? painting.pins : [];
      const freshHuePins = pins.filter((pin) => pin && !usedHues.includes(pin.hue));
      const candidates = freshHuePins.length > 0 ? freshHuePins : pins;
      const presetPin =
        candidates[Math.floor(rng() * candidates.length)] || pins[0] || null;
      if (presetPin && presetPin.hue) {
        usedHues.push(presetPin.hue);
      }
      return {
        painting,
        presetPin,
        paletteItems: [],
      };
    });

    return { rounds };
  }

  function getAverageRgb(imageData, w, h, px, py, radius = 5) {
    const data = imageData.data;
    const r2 = radius * radius;
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let count = 0;

    for (let dy = -radius; dy <= radius; dy++) {
      const ny = py + dy;
      if (ny < 0 || ny >= h) continue;
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const nx = px + dx;
        if (nx < 0 || nx >= w) continue;
        const idx = (ny * w + nx) * 4;
        if (data[idx + 3] < 200) continue;
        sumR += data[idx];
        sumG += data[idx + 1];
        sumB += data[idx + 2];
        count++;
      }
    }

    if (count === 0) {
      const cIdx =
        (Math.min(h - 1, Math.max(0, py)) * w +
          Math.min(w - 1, Math.max(0, px))) *
        4;
      return { r: data[cIdx], g: data[cIdx + 1], b: data[cIdx + 2] };
    }

    return {
      r: Math.round(sumR / count),
      g: Math.round(sumG / count),
      b: Math.round(sumB / count),
    };
  }

  function findPaintingPin(
    imageData,
    w,
    h,
    painting,
    rng = Math.random,
    excludedHues = null
  ) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const rawPins = shuffleFisherYates(painting && painting.pins ? painting.pins : [], rand);
    const validCandidates = [];

    for (const pin of rawPins) {
      const px = Math.min(w - 1, Math.max(0, Math.round(pin.x * w)));
      const py = Math.min(h - 1, Math.max(0, Math.round(pin.y * h)));
      const avgRgb = getAverageRgb(imageData, w, h, px, py, 5);
      if (isValidTargetColor(avgRgb.r, avgRgb.g, avgRgb.b)) {
        validCandidates.push({
          x: px / w,
          y: py / h,
          px,
          py,
          rgb: avgRgb,
          hue: classifyHue(avgRgb.r, avgRgb.g, avgRgb.b),
        });
      }
    }

    if (validCandidates.length > 0) {
      let pool = validCandidates;
      if (excludedHues) {
        const excludedSet = new Set(excludedHues);
        if (excludedSet.size > 0) {
          const nonExcluded = validCandidates.filter(
            (c) => !excludedSet.has(c.hue)
          );
          if (nonExcluded.length > 0) {
            pool = nonExcluded;
          }
        }
      }
      return pool[Math.floor(rand() * pool.length)];
    }

    // Fallback grid scan if preset pins do not pass validity threshold
    const marginX = Math.max(12, Math.round(w * 0.08));
    const marginY = Math.max(12, Math.round(h * 0.08));
    const excludedSet = excludedHues ? new Set(excludedHues) : new Set();
    let bestAny = null;
    let bestNonExcluded = null;

    for (let py = marginY; py <= h - marginY; py += 12) {
      for (let px = marginX; px <= w - marginX; px += 12) {
        const avgRgb = getAverageRgb(imageData, w, h, px, py, 5);
        if (!isValidTargetColor(avgRgb.r, avgRgb.g, avgRgb.b)) continue;
        const lab = rgbToOklab(avgRgb.r, avgRgb.g, avgRgb.b);
        const chroma = Math.hypot(lab.a, lab.b);
        const hue = classifyHue(avgRgb.r, avgRgb.g, avgRgb.b);
        const item = {
          x: px / w,
          y: py / h,
          px,
          py,
          rgb: avgRgb,
          chroma,
          hue,
        };
        if (!bestAny || chroma > bestAny.chroma) bestAny = item;
        if (
          excludedSet.size > 0 &&
          !excludedSet.has(hue) &&
          (!bestNonExcluded || chroma > bestNonExcluded.chroma)
        ) {
          bestNonExcluded = item;
        }
      }
    }

    const chosen = bestNonExcluded || bestAny;
    return chosen
      ? {
          x: chosen.x,
          y: chosen.y,
          px: chosen.px,
          py: chosen.py,
          rgb: chosen.rgb,
          hue: chosen.hue,
        }
      : null;
  }

  window.IroGuesserPaintings = Object.assign(window.IroGuesserPaintings || {}, {
    PAINTINGS,
    DIFFICULTY_ORDER,
    loadPaintingImage,
    rgbToLab,
    ciede2000,
    rgbToOklab,
    oklabDeltaE,
    isHueConcentrated,
    oklabToLinearSrgb,
    generateHue16Palette,
    isValidTargetColor,
    classifyHue,
    shuffleFisherYates,
    getUniquePaintingPool,
    createPaintingGameSession,
    getAverageRgb,
    findPaintingPin,
  });
})();

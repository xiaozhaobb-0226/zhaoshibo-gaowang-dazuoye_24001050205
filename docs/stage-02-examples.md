<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-14 -->
# 阶段二实际接口请求与响应示例

来源：Newman真实执行结果，运行时间UTC 2026-12-14T11:24:19.224Z。共72次请求，密码/Authorization/token已脱敏。随机ID和临时端口保留本次实际值，不是手写模拟数据。

## 01 Event list

```text
GET http://127.0.0.1:50473/api/events?page=1&size=2
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "fb4913e7-1c5a-4071-a84c-cac77e3b6a97"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoList": [
      {
        "zhaoId": "deyunshe",
        "zhaoCategory": "crosstalk",
        "zhaoVenueId": "dalian-sports",
        "zhaoKind": "event",
        "zhaoTitle": "“三十而立 岁月流金”2026德云社相声专场",
        "zhaoTag": "相声",
        "zhaoImage": "zhao-poster-crosstalk-deyunshe-dalian.jpg",
        "zhaoPrice": 199,
        "zhaoCity": "大连",
        "zhaoVenue": "大连体育中心",
        "zhaoDate": "2026-12-28",
        "zhaoDescription": "熟悉的包袱，全新的欢笑。和喜爱的相声演员一起，在岁末收获一场轻松愉快的现场体验。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "vienna",
        "zhaoCategory": "music",
        "zhaoVenueId": "dalian-theatre",
        "zhaoKind": "event",
        "zhaoTitle": "【限时早鸟折扣】奥地利维也纳新年之声交响音乐会",
        "zhaoTag": "音乐会",
        "zhaoImage": "zhao-poster-music-vienna-new-year.jpg",
        "zhaoPrice": 100,
        "zhaoCity": "大连",
        "zhaoVenue": "大连国际会议中心大剧院",
        "zhaoDate": "2027-01-01",
        "zhaoDescription": "以悠扬的交响乐迎接新年，在经典旋律中感受音乐带来的温暖与力量。",
        "zhaoBadge": "折起"
      }
    ],
    "zhaoTotal": 11,
    "zhaoPage": 1,
    "zhaoSize": 2
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS Paged 11 event records

## 02 Event detail

```text
GET http://127.0.0.1:50473/api/events/anpu
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "642fe569-84db-4c26-aa7a-0df3ffc71f20"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "anpu",
    "zhaoCategory": "concert",
    "zhaoVenueId": null,
    "zhaoKind": "event",
    "zhaoTitle": "安溥 to ebb “潮水箴言”演唱会",
    "zhaoTag": "演唱会",
    "zhaoImage": "zhao-poster-concert-anpu-tide-zhuji.jpg",
    "zhaoPrice": 480,
    "zhaoCity": "诸暨",
    "zhaoVenue": "诸暨西施篮球中心",
    "zhaoDate": "2027-01-02",
    "zhaoDescription": "让声音像潮水一般涌来，与安溥相聚现场，听见那些与生活相互呼应的歌。",
    "zhaoBadge": ""
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS Correct detail and description

## 03 Search

```text
GET http://127.0.0.1:50473/api/events/search?kw=%E5%8D%95%E4%BE%9D%E7%BA%AF&page=1&size=2
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "2631e25e-dab4-402a-b62b-c8f8f2cf6441"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoList": [
      {
        "zhaoId": "shanyichun",
        "zhaoCategory": "concert",
        "zhaoVenueId": "beijing-stadium",
        "zhaoKind": "event",
        "zhaoTitle": "单依纯「纯妹妹2.0」演唱会·北京站",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-shanyichun-chun-2-0-beijing.jpg",
        "zhaoPrice": 380,
        "zhaoCity": "北京",
        "zhaoVenue": "国家体育馆",
        "zhaoDate": "2026-12-18",
        "zhaoDescription": "在细腻的歌声里，收藏一次独属于现场的感动。",
        "zhaoBadge": ""
      }
    ],
    "zhaoTotal": 1,
    "zhaoPage": 1,
    "zhaoSize": 2
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS Search match

## 04 Categories

```text
GET http://127.0.0.1:50473/api/categories
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "ce1432bb-924e-4282-84c2-a10ea70beb07"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoList": [
      {
        "zhaoId": "concert",
        "zhaoName": "演唱会",
        "zhaoSort": 0
      },
      {
        "zhaoId": "theater",
        "zhaoName": "话剧音乐剧",
        "zhaoSort": 1
      },
      {
        "zhaoId": "movie",
        "zhaoName": "电影",
        "zhaoSort": 2
      },
      {
        "zhaoId": "park",
        "zhaoName": "景点乐园",
        "zhaoSort": 3
      },
      {
        "zhaoId": "sport",
        "zhaoName": "体育电竞",
        "zhaoSort": 4
      },
      {
        "zhaoId": "festival",
        "zhaoName": "音乐节",
        "zhaoSort": 5
      },
      {
        "zhaoId": "live",
        "zhaoName": "Livehouse",
        "zhaoSort": 6
      },
      {
        "zhaoId": "dance",
        "zhaoName": "舞蹈舞剧",
        "zhaoSort": 7
      },
      {
        "zhaoId": "crosstalk",
        "zhaoName": "相声曲艺",
        "zhaoSort": 8
      },
      {
        "zhaoId": "music",
        "zhaoName": "音乐会",
        "zhaoSort": 9
      }
    ]
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS 10 categories

## 05 Home compatibility

```text
GET http://127.0.0.1:50473/api/home
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "871ccaed-8141-4d45-a4f0-fc622cfc9bd1"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoMeta": {
      "zhaoAuthor": "赵士渤",
      "zhaoStudentId": "24001050205",
      "zhaoDate": "2026-12-14",
      "zhaoNotice": "课程演示数据，非实时票务信息"
    },
    "zhaoCities": [
      "大连",
      "北京",
      "上海",
      "广州",
      "深圳",
      "杭州",
      "成都",
      "福州"
    ],
    "zhaoPromotions": {
      "zhaoTicketId": "samans",
      "zhaoSaleId": "music-moon"
    },
    "zhaoEvents": [
      {
        "zhaoId": "deyunshe",
        "zhaoCategory": "crosstalk",
        "zhaoVenueId": "dalian-sports",
        "zhaoKind": "event",
        "zhaoTitle": "“三十而立 岁月流金”2026德云社相声专场",
        "zhaoTag": "相声",
        "zhaoImage": "zhao-poster-crosstalk-deyunshe-dalian.jpg",
        "zhaoPrice": 199,
        "zhaoCity": "大连",
        "zhaoVenue": "大连体育中心",
        "zhaoDate": "2026-12-28",
        "zhaoDescription": "熟悉的包袱，全新的欢笑。和喜爱的相声演员一起，在岁末收获一场轻松愉快的现场体验。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "vienna",
        "zhaoCategory": "music",
        "zhaoVenueId": "dalian-theatre",
        "zhaoKind": "event",
        "zhaoTitle": "【限时早鸟折扣】奥地利维也纳新年之声交响音乐会",
        "zhaoTag": "音乐会",
        "zhaoImage": "zhao-poster-music-vienna-new-year.jpg",
        "zhaoPrice": 100,
        "zhaoCity": "大连",
        "zhaoVenue": "大连国际会议中心大剧院",
        "zhaoDate": "2027-01-01",
        "zhaoDescription": "以悠扬的交响乐迎接新年，在经典旋律中感受音乐带来的温暖与力量。",
        "zhaoBadge": "折起"
      },
      {
        "zhaoId": "anpu",
        "zhaoCategory": "concert",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "安溥 to ebb “潮水箴言”演唱会",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-anpu-tide-zhuji.jpg",
        "zhaoPrice": 480,
        "zhaoCity": "诸暨",
        "zhaoVenue": "诸暨西施篮球中心",
        "zhaoDate": "2027-01-02",
        "zhaoDescription": "让声音像潮水一般涌来，与安溥相聚现场，听见那些与生活相互呼应的歌。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "notre-dame",
        "zhaoCategory": "dance",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "西班牙弗拉明戈经典舞剧《巴黎圣母院》",
        "zhaoTag": "舞剧",
        "zhaoImage": "zhao-poster-dance-notre-dame-de-paris.jpg",
        "zhaoPrice": 68,
        "zhaoCity": "大连",
        "zhaoVenue": "大连开发区大剧院",
        "zhaoDate": "2026-12-26",
        "zhaoDescription": "以充满张力的弗拉明戈舞步，演绎经典文学中的命运、爱与勇气。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "music-moon",
        "zhaoCategory": "concert",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "【2027私奔月球计划】流行摇滚民谣跨年音乐现场",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
        "zhaoPrice": 49,
        "zhaoCity": "大连",
        "zhaoVenue": "城市音乐现场",
        "zhaoDate": "2026-12-31",
        "zhaoDescription": "把地球的烦恼暂时留在身后，和朋友一起奔赴充满想象力的跨年音乐现场。",
        "zhaoBadge": "超值"
      },
      {
        "zhaoId": "la-la-land",
        "zhaoCategory": "music",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "《爱乐之城》浪漫旋律金曲音乐会",
        "zhaoTag": "音乐会",
        "zhaoImage": "zhao-poster-music-la-la-land.jpg",
        "zhaoPrice": 180,
        "zhaoCity": "大连",
        "zhaoVenue": "大连连艺剧院",
        "zhaoDate": "2026-12-20",
        "zhaoDescription": "重温电影中的动人旋律，让爵士与浪漫在这个冬夜相遇。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "samans",
        "zhaoCategory": "live",
        "zhaoVenueId": "dalian-hertz",
        "zhaoKind": "event",
        "zhaoTitle": "大连 · 萨满乐队20周年巡演第2季",
        "zhaoTag": "Livehouse",
        "zhaoImage": "zhao-poster-live-the-samans-resource-season-2.jpg",
        "zhaoPrice": 168,
        "zhaoCity": "大连",
        "zhaoVenue": "赫兹空间（佳兆业店）",
        "zhaoDate": "2026-12-25",
        "zhaoDescription": "萨满乐队二十周年 RE:SOURCE 复原巡演，与乐迷一起重返热烈现场。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "shanyichun",
        "zhaoCategory": "concert",
        "zhaoVenueId": "beijing-stadium",
        "zhaoKind": "event",
        "zhaoTitle": "单依纯「纯妹妹2.0」演唱会·北京站",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-shanyichun-chun-2-0-beijing.jpg",
        "zhaoPrice": 380,
        "zhaoCity": "北京",
        "zhaoVenue": "国家体育馆",
        "zhaoDate": "2026-12-18",
        "zhaoDescription": "在细腻的歌声里，收藏一次独属于现场的感动。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "hong-kong",
        "zhaoCategory": "concert",
        "zhaoVenueId": "dalian-club",
        "zhaoKind": "event",
        "zhaoTitle": "声声不息 · 港乐经典金曲演唱会",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-music-hong-kong-classics.jpg",
        "zhaoPrice": 128,
        "zhaoCity": "大连",
        "zhaoVenue": "大连人民文化俱乐部",
        "zhaoDate": "2026-12-27",
        "zhaoDescription": "那些陪伴成长的粤语旋律，将在现场再度响起。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "shallowend",
        "zhaoCategory": "live",
        "zhaoVenueId": "dalian-hertz",
        "zhaoKind": "event",
        "zhaoTitle": "浅水 SHALLOWEND「容器」巡演·大连站",
        "zhaoTag": "Livehouse",
        "zhaoImage": "zhao-poster-live-shallowend-rongqi-dalian.jpg",
        "zhaoPrice": 120,
        "zhaoCity": "大连",
        "zhaoVenue": "赫兹空间（佳兆业店）",
        "zhaoDate": "2026-12-18",
        "zhaoDescription": "在器乐与人声交织的空间里，找到属于自己的共鸣。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "hour25",
        "zhaoCategory": "concert",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "跨年演唱会 · 第25小时",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-kuanian-di25xiaoshi.jpg",
        "zhaoPrice": 99,
        "zhaoCity": "大连",
        "zhaoVenue": "城市音乐现场",
        "zhaoDate": "2026-12-31",
        "zhaoDescription": "在新旧交替的一刻，用一场音乐会延长相聚的时光。",
        "zhaoBadge": ""
      }
    ],
    "zhaoMovies": [
      {
        "zhaoId": "avengers",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "复仇者联盟 5",
        "zhaoTag": "IMAX 2D",
        "zhaoImage": "zhao-poster-movie-avengers-5.jpg",
        "zhaoPrice": 0,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoDescription": "超级英雄再次集结。该条目使用用户提供海报，仅作课程页面展示，不代表真实上映与预售信息。",
        "zhaoBadge": "已领券",
        "zhaoAction": "预售",
        "zhaoPresale": true,
        "zhaoWant": "167.9 万想看"
      },
      {
        "zhaoId": "wangjunkai",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "王俊凯“当·潮”",
        "zhaoTag": "CINITY",
        "zhaoImage": "zhao-poster-concert-wangjunkai-kuanian.jpg",
        "zhaoPrice": 0,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoDescription": "王俊凯跨年现场特别影像展示。为对照参考图的电影区域排版使用此海报，不代表真实院线影片。",
        "zhaoBadge": "特惠",
        "zhaoAction": "购票"
      },
      {
        "zhaoId": "les-miserables",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "悲惨世界",
        "zhaoTag": "铂金·买一赠一",
        "zhaoImage": "zhao-poster-movie-les-miserables.jpg",
        "zhaoPrice": 0,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoDescription": "雨果经典故事的银幕呈现，在命运交织的故事里感受人性的微光。",
        "zhaoBadge": "19.9元起",
        "zhaoAction": "购票"
      },
      {
        "zhaoId": "hidden-love",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "偷偷藏不住",
        "zhaoTag": "铂金·买一赠一",
        "zhaoImage": "zhao-poster-movie-hidden-love.jpg",
        "zhaoPrice": 0,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoDescription": "关于青春与暗恋的温暖故事。海报与影片信息用于课程演示。",
        "zhaoBadge": "特惠",
        "zhaoAction": "购票"
      },
      {
        "zhaoId": "clayface",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "泥面人",
        "zhaoTag": "特惠",
        "zhaoImage": "zhao-poster-movie-clayface.jpg",
        "zhaoPrice": 0,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoDescription": "光影之下，真实与伪装的边界渐渐模糊。海报与影片信息用于课程演示。",
        "zhaoBadge": "",
        "zhaoAction": "购票"
      }
    ]
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS Home data shapes

## 06 Venue filtering

```text
GET http://127.0.0.1:50473/api/venues/search?kw=%E8%BD%AF%E4%BB%B6%E5%9B%AD&sort=distance
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "a260cb67-450c-463f-91e2-eada6017e0e4"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoList": [
      {
        "zhaoId": "xingmei-software",
        "zhaoType": "cinema",
        "zhaoName": "大连中影星美国际影城（软件园店）",
        "zhaoCity": "大连",
        "zhaoDistrict": "甘井子区",
        "zhaoBrand": "中影星美",
        "zhaoAddress": "甘井子区高新园区软件园路1A-12（软景中心商业街）",
        "zhaoDistance": 0.6,
        "zhaoPrice": 25.9,
        "zhaoRecommended": false,
        "zhaoOffers": [
          "影城卡",
          "券包·5.3折起"
        ],
        "zhaoServices": [
          "退票",
          "改签",
          "观影小食",
          "艺术影厅"
        ],
        "zhaoDescription": "软件园周边的便捷观影去处，可在下班或课余时间与朋友相聚。",
        "zhaoHours": "10:00–23:30（演示）"
      }
    ],
    "zhaoTotal": 1,
    "zhaoPage": 1,
    "zhaoSize": 4
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS Venue search match

## 07 Venue services

```text
GET http://127.0.0.1:50473/api/venues?services=%E9%80%80%E7%A5%A8,%E5%8F%AF%E5%81%9C%E8%BD%A6&page=1&size=2
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "f17aa833-2ba7-4e84-8416-c2748a95b39f"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoList": [
      {
        "zhaoId": "huachen-heishijiao",
        "zhaoType": "cinema",
        "zhaoName": "中影华臣影城（黑石礁店）送免费停车",
        "zhaoCity": "大连",
        "zhaoDistrict": "沙河口区",
        "zhaoBrand": "中影华臣",
        "zhaoAddress": "沙河口区中山路673号辰熙天街（原富丽庭生活广场）",
        "zhaoDistance": 2.6,
        "zhaoPrice": 19.9,
        "zhaoRecommended": false,
        "zhaoOffers": [
          "特惠·最高减10.1元",
          "影城卡",
          "券包·5.3折起"
        ],
        "zhaoServices": [
          "退票",
          "改签",
          "观影小食",
          "艺术影厅",
          "可停车"
        ],
        "zhaoDescription": "黑石礁商圈影院，支持多种观影配套服务。停车及退改服务以真实影院公示为准。",
        "zhaoHours": "09:30–23:30（演示）"
      },
      {
        "zhaoId": "oscar-jinhui",
        "zhaoType": "cinema",
        "zhaoName": "奥斯卡国际影城（送2小时地下停车）（锦辉店）",
        "zhaoCity": "大连",
        "zhaoDistrict": "甘井子区",
        "zhaoBrand": "奥斯卡",
        "zhaoAddress": "甘井子区高新园区黄浦路517号锦辉购物广场5层",
        "zhaoDistance": 3.1,
        "zhaoPrice": 19.9,
        "zhaoRecommended": false,
        "zhaoOffers": [
          "影城卡",
          "券包·5.3折起"
        ],
        "zhaoServices": [
          "退票",
          "改签",
          "观影小食",
          "可停车"
        ],
        "zhaoDescription": "购物与观影相结合的休闲空间。当前为本地演示，不提供实际停车券。",
        "zhaoHours": "10:00–23:00（演示）"
      }
    ],
    "zhaoTotal": 4,
    "zhaoPage": 1,
    "zhaoSize": 2
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS All service predicates

## 08 Venue detail

```text
GET http://127.0.0.1:50473/api/venues/shangying-jinhui
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "e7d53a57-fa36-49a8-a28c-25536759ed3c"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "shangying-jinhui",
    "zhaoType": "cinema",
    "zhaoName": "大连上影国际影城（数码路锦辉店）",
    "zhaoCity": "大连",
    "zhaoDistrict": "沙河口区",
    "zhaoBrand": "上影国际",
    "zhaoAddress": "沙河口区辽宁省大连市沙河口区数码路南段13号-2 锦辉购物广场",
    "zhaoDistance": 1.8,
    "zhaoPrice": 14,
    "zhaoMemberPrice": 10,
    "zhaoRecommended": true,
    "zhaoOffers": [
      "铂金·买一赠一",
      "铂金·会员价",
      "特惠·最高减10.1元",
      "影城卡",
      "券包·3.3折起"
    ],
    "zhaoServices": [
      "退票",
      "改签",
      "观影小食"
    ],
    "zhaoDescription": "位于数码路商圈的影院，适合与朋友相约观影。此处的地址、价格、距离与服务仅用于课程界面演示。",
    "zhaoHours": "10:00–23:00（演示）"
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 09 Venue options

```text
GET http://127.0.0.1:50473/api/venues/options
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "8799cee4-056e-4c7f-a713-abe61dd6c13e"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoCities": [
      "大连",
      "北京",
      "上海",
      "广州",
      "深圳",
      "杭州",
      "成都",
      "福州"
    ],
    "zhaoDistricts": [
      "沙河口区",
      "甘井子区"
    ],
    "zhaoCinemaBrands": [
      "上影国际",
      "中影星美",
      "中影华臣",
      "奥斯卡",
      "万达影城",
      "博纳国际"
    ],
    "zhaoServices": [
      "退票",
      "改签",
      "观影小食",
      "艺术影厅",
      "可停车",
      "IMAX"
    ],
    "zhaoBrands": [
      {
        "zhaoId": "huixiao",
        "zhaoName": "汇笑喜剧",
        "zhaoLogo": "zhao-brand-huixiao.svg",
        "zhaoEvents": [
          "周末即兴喜剧",
          "城市脱口秀开放麦",
          "笑声满座专场",
          "新声喜剧之夜",
          "周五下班快乐",
          "双人即兴现场",
          "冬日喜剧小剧场",
          "跨年欢笑派对"
        ]
      },
      {
        "zhaoId": "yinhe",
        "zhaoName": "银河左岸",
        "zhaoLogo": "zhao-brand-yinhe.svg",
        "zhaoEvents": [
          "银河左岸音乐现场"
        ]
      }
    ],
    "zhaoLocation": "辽宁省大连市甘井子区软件园路靠近大连东软信息学院",
    "zhaoNotice": "课程演示数据；价格、距离、服务权益及位置不代表实时营业信息"
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 10 Live compatibility

```text
GET http://127.0.0.1:50473/api/live
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "3b2b0ed5-2732-4a65-a8d8-c59c704b1d90"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoMeta": {
      "zhaoAuthor": "赵士渤",
      "zhaoStudentId": "24001050205",
      "zhaoDate": "2026-12-14",
      "zhaoNotice": "本地海报图文演示；热度、用户与活动为样例；无真实视频、抽奖、奖品或库存"
    },
    "zhaoCategories": [
      {
        "zhaoId": "all",
        "zhaoName": "全部"
      },
      {
        "zhaoId": "concert",
        "zhaoName": "演唱会"
      },
      {
        "zhaoId": "theater",
        "zhaoName": "话剧音乐剧"
      },
      {
        "zhaoId": "festival",
        "zhaoName": "音乐节"
      },
      {
        "zhaoId": "live",
        "zhaoName": "Livehouse"
      },
      {
        "zhaoId": "dance",
        "zhaoName": "舞蹈舞剧"
      },
      {
        "zhaoId": "crosstalk",
        "zhaoName": "相声曲艺"
      }
    ],
    "zhaoRanking": [
      {
        "zhaoId": "chun-first",
        "zhaoTitle": "北京 · 单依纯「纯妹妹2.0」",
        "zhaoHeat": 1995000
      },
      {
        "zhaoId": "anpu-night",
        "zhaoTitle": "诸暨 · 安溥“潮水箴言”",
        "zhaoHeat": 1682000
      },
      {
        "zhaoId": "moon-night",
        "zhaoTitle": "大连 · 2027私奔月球计划",
        "zhaoHeat": 1436000
      }
    ],
    "zhaoActivities": [
      {
        "zhaoTitle": "炸裂舞台剧",
        "zhaoSubtitle": "看完立刻想买票！",
        "zhaoCategory": "dance",
        "zhaoDescription": "从舞步到故事，在舞台的每一次转场里感受生命力。看看本地舞剧分享吧。"
      },
      {
        "zhaoTitle": "记录现场赢好礼",
        "zhaoSubtitle": "分享属于你的热爱",
        "zhaoCategory": "concert",
        "zhaoDescription": "课程主题活动展示：记录演出时光。本项目不接收真实投稿、不进行真实评奖或发放奖品。"
      },
      {
        "zhaoTitle": "今晚去听乐队",
        "zhaoSubtitle": "Livehouse见！",
        "zhaoCategory": "live",
        "zhaoDescription": "让旋律填满夜晚，发现本地示例中的乐队图文。"
      }
    ],
    "zhaoPosts": [
      {
        "zhaoEvent": "单依纯「纯妹妹2.0」演唱会·北京站",
        "zhaoTopic": "记录现场赢好礼",
        "zhaoDiscussion": "14.3万讨论",
        "zhaoAvatarColor": "#d8aa6e",
        "zhaoId": "chun-first",
        "zhaoAuthorId": "winwin",
        "zhaoAuthor": "Let's Win Win",
        "zhaoCategory": "concert",
        "zhaoEventId": "shanyichun",
        "zhaoImage": "zhao-poster-concert-shanyichun-chun-2-0-beijing.jpg",
        "zhaoTitle": "还有什么比纯妹妹更好的，一直都超期待这场演唱会，终于等到相见！",
        "zhaoBody": "有些歌适合在耳机里反复听，有些感动只有在现场才能完整收藏。把期待留给相见的那天。当前配图为用户提供的演出海报，并非现场实拍或视频。",
        "zhaoLikes": 351,
        "zhaoTop": true
      },
      {
        "zhaoEvent": "单依纯「纯妹妹2.0」演唱会·北京站",
        "zhaoAvatarColor": "#b8a5e8",
        "zhaoId": "chun-city",
        "zhaoAuthorId": "maizi",
        "zhaoAuthor": "麦子 ptbupt",
        "zhaoCategory": "concert",
        "zhaoEventId": "shanyichun",
        "zhaoImage": "zhao-poster-concert-shanyichun-chun-2-0-beijing.jpg",
        "zhaoTitle": "把歌声装进这个冬天",
        "zhaoBody": "城市很大，音乐让彼此靠近。每一次大合唱，都值得认真记录。这是海报图文预览，无视频素材。",
        "zhaoLikes": 23,
        "zhaoTop": false
      },
      {
        "zhaoEvent": "安溥 to ebb “潮水箴言”演唱会",
        "zhaoTopic": "那些让人难忘的歌",
        "zhaoDiscussion": "3.2万讨论",
        "zhaoAvatarColor": "#82b7b8",
        "zhaoId": "anpu-night",
        "zhaoAuthorId": "tide",
        "zhaoAuthor": "听潮的人",
        "zhaoCategory": "concert",
        "zhaoEventId": "anpu",
        "zhaoImage": "zhao-poster-concert-anpu-tide-zhuji.jpg",
        "zhaoTitle": "让潮水一样的歌声，带我们回到最初。",
        "zhaoBody": "想象灯光暗下的瞬间，只剩下旋律在空气中缓缓流动。这里是课程观演分享样例，不代表真实用户评价。",
        "zhaoLikes": 198,
        "zhaoTop": true
      },
      {
        "zhaoEvent": "跨年演唱会 · 第25小时",
        "zhaoAvatarColor": "#b8a5e8",
        "zhaoId": "wang-countdown",
        "zhaoAuthorId": "maizi",
        "zhaoAuthor": "麦子 ptbupt",
        "zhaoCategory": "concert",
        "zhaoEventId": "hour25",
        "zhaoImage": "zhao-poster-concert-wangjunkai-kuanian.jpg",
        "zhaoTitle": "把热爱留在灯光亮起的那一秒",
        "zhaoBody": "期待跨年的第一声欢呼。海报素材用于课程页面演示，暂无视频或真实演出档期核验。",
        "zhaoLikes": 286,
        "zhaoTop": true
      },
      {
        "zhaoEvent": "大连 · 萨满乐队20周年巡演第2季",
        "zhaoAvatarColor": "#df927a",
        "zhaoId": "samans-live",
        "zhaoAuthorId": "rock",
        "zhaoAuthor": "不散场的摇滚",
        "zhaoCategory": "live",
        "zhaoEventId": "samans",
        "zhaoImage": "zhao-poster-live-the-samans-resource-season-2.jpg",
        "zhaoTitle": "乐队的声音，还是要在现场听。",
        "zhaoBody": "二十年的热爱，化作每一个节拍里的坚持。配图为原始海报，不是演出现场录像。",
        "zhaoLikes": 89,
        "zhaoTop": false
      },
      {
        "zhaoEvent": "西班牙弗拉明戈经典舞剧《巴黎圣母院》",
        "zhaoAvatarColor": "#bd9f74",
        "zhaoId": "dance-paris",
        "zhaoAuthorId": "stage",
        "zhaoAuthor": "舞台收藏家",
        "zhaoCategory": "dance",
        "zhaoEventId": "notre-dame",
        "zhaoImage": "zhao-poster-dance-notre-dame-de-paris.jpg",
        "zhaoTitle": "一场舞剧，读懂故事里的爱与勇气。",
        "zhaoBody": "弗拉明戈的节奏与经典故事相遇，每一次旋转都是情感的表达。这是课程示例图文。",
        "zhaoLikes": 67,
        "zhaoTop": true
      },
      {
        "zhaoEvent": "【2027私奔月球计划】流行摇滚民谣跨年音乐现场",
        "zhaoAvatarColor": "#d8aa6e",
        "zhaoId": "moon-night",
        "zhaoAuthorId": "winwin",
        "zhaoAuthor": "Let's Win Win",
        "zhaoCategory": "concert",
        "zhaoEventId": "music-moon",
        "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
        "zhaoTitle": "下一站，和你一起私奔月球。",
        "zhaoBody": "把愿望写进歌里，向下一年的快乐出发。当前为本地海报展示，不是现场视频。",
        "zhaoLikes": 146,
        "zhaoTop": false
      },
      {
        "zhaoEvent": "“三十而立 岁月流金”2026德云社相声专场",
        "zhaoAvatarColor": "#bd9f74",
        "zhaoId": "deyun-laugh",
        "zhaoAuthorId": "stage",
        "zhaoAuthor": "舞台收藏家",
        "zhaoCategory": "crosstalk",
        "zhaoEventId": "deyunshe",
        "zhaoImage": "zhao-poster-crosstalk-deyunshe-dalian.jpg",
        "zhaoTitle": "今天的快乐，是一场笑到散场的相声。",
        "zhaoBody": "在一问一答的节奏里，收藏这个冬天的轻松时刻。分享内容为课程样例。",
        "zhaoLikes": 52,
        "zhaoTop": false
      }
    ]
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS 8 joined posts

## 11 Demo profile

```text
GET http://127.0.0.1:50473/api/profile
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "bca1e1c3-8750-4fbc-8dda-3bb93d56d128"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoMeta": {
      "zhaoAuthor": "赵士渤",
      "zhaoStudentId": "24001050205",
      "zhaoDate": "2026-12-14",
      "zhaoNotice": "课程演示账号。足迹、纪念票、优惠券和动态为示例，不代表真实订单、会员资格或个人履历。"
    },
    "zhaoUser": {
      "zhaoName": "赵士渤",
      "zhaoLevel": "铂金会员",
      "zhaoCity": "大连市",
      "zhaoFans": 0,
      "zhaoLikes": 0
    },
    "zhaoVipDescription": "电影 · 指定影院6元双人电影代金券",
    "zhaoFootprints": [
      {
        "zhaoEventId": "la-la-land",
        "zhaoDate": "2026-12-01",
        "zhaoNote": "冬日的第一场浪漫旋律（示例）"
      },
      {
        "zhaoEventId": "music-moon",
        "zhaoDate": "2026-11-28",
        "zhaoNote": "把热爱写进歌里（示例）"
      }
    ],
    "zhaoSouvenirs": [
      {
        "zhaoEventId": "la-la-land",
        "zhaoCode": "DEMO-001"
      },
      {
        "zhaoEventId": "music-moon",
        "zhaoCode": "DEMO-002"
      }
    ],
    "zhaoCoupons": [
      {
        "zhaoId": "movie4",
        "zhaoTitle": "电影立减4元",
        "zhaoDescription": "电影权益样例，不能在真实影院核销，无实际兑换码。"
      },
      {
        "zhaoId": "popcorn",
        "zhaoTitle": "观影爆米花体验券",
        "zhaoDescription": "爆米花权益界面展示，不提供真实商品。"
      },
      {
        "zhaoId": "movie-double",
        "zhaoTitle": "双人电影代金券",
        "zhaoDescription": "指定影院优惠权益展示，具体权益请以真实官方规则为准。"
      }
    ],
    "zhaoMessages": [
      {
        "zhaoId": "notice",
        "zhaoTitle": "欢迎来到大麦课程项目",
        "zhaoBody": "这里是个人中心界面演示，没有真实交易或实名认证。"
      },
      {
        "zhaoId": "privacy",
        "zhaoTitle": "本地数据说明",
        "zhaoBody": "昵称、已读状态与演示地址仅保存在当前浏览器。请勿输入身份证、真实住址等敏感信息。"
      },
      {
        "zhaoId": "update",
        "zhaoTitle": "现场页面已更新",
        "zhaoBody": "可以在现场页浏览海报图文、点赞和关注示例作者。"
      }
    ],
    "zhaoRecommendations": [
      "hour25",
      "music-moon",
      "shanyichun",
      "anpu"
    ],
    "zhaoActivities": [
      {
        "zhaoId": "activity1",
        "zhaoTitle": "收藏这个冬天的旋律",
        "zhaoEventId": "la-la-land"
      },
      {
        "zhaoId": "activity2",
        "zhaoTitle": "下一场相见，私奔月球",
        "zhaoEventId": "music-moon"
      },
      {
        "zhaoId": "activity3",
        "zhaoTitle": "把热爱写进现场",
        "zhaoEventId": "samans"
      },
      {
        "zhaoId": "activity4",
        "zhaoTitle": "期待新年的第一首歌",
        "zhaoEventId": "hour25"
      },
      {
        "zhaoId": "activity5",
        "zhaoTitle": "让潮水一般的歌声响起",
        "zhaoEventId": "anpu"
      },
      {
        "zhaoId": "activity6",
        "zhaoTitle": "故事里的舞步与勇气",
        "zhaoEventId": "notre-dame"
      }
    ]
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 12 VIP data draft

```text
GET http://127.0.0.1:50473/api/vip
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "02854ae5-1216-48f1-8a5f-57aceab551a1"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoMeta": {
      "zhaoAuthor": "赵士渤",
      "zhaoStudentId": "24001050205",
      "zhaoDate": "2026-12-14",
      "zhaoNotice": "本地课程演示账号，不代表真实会员、积分、库存或活动资格"
    },
    "zhaoMember": {
      "zhaoName": "赵士渤",
      "zhaoLevel": "铂金会员",
      "zhaoExpiry": "2027.12.31",
      "zhaoGrowth": 346,
      "zhaoTarget": 800,
      "zhaoPoints": 630,
      "zhaoUpgradePrice": 388
    },
    "zhaoBenefits": [
      {
        "zhaoId": "ticket",
        "zhaoTitle": "电子纪念票",
        "zhaoIcon": "zhao-ticket",
        "zhaoDescription": "把每一次奔赴现场的热爱珍藏。本地演示暂未关联真实订单，暂无电子纪念票。"
      },
      {
        "zhaoId": "badge",
        "zhaoTitle": "徽章",
        "zhaoIcon": "zhao-medal",
        "zhaoDescription": "解锁热爱徽章，记录你的观演足迹。当前展示铂金会员演示徽章，不关联真实会员等级。"
      },
      {
        "zhaoId": "price",
        "zhaoTitle": "演出会员价",
        "zhaoIcon": "zhao-vip-ticket",
        "zhaoDescription": "精选演出会员专享价，具体范围以官方活动规则为准。本项目仅展示权益说明。"
      },
      {
        "zhaoId": "priority",
        "zhaoTitle": "演出优先购",
        "zhaoIcon": "zhao-cart",
        "zhaoDescription": "部分活动可享优先购资格。本地页面不提供抢票通道或优先购买保证。"
      },
      {
        "zhaoId": "more",
        "zhaoTitle": "更多权益",
        "zhaoIcon": "zhao-gift",
        "zhaoDescription": "电影优惠、专属活动、积分好礼等权益展示。会员权益以真实平台规则为准，本页不提供实际开通。"
      }
    ],
    "zhaoMovie": {
      "zhaoTitle": "复仇者联盟5",
      "zhaoImage": "zhao-poster-movie-avengers-5.jpg"
    },
    "zhaoShow": {
      "zhaoTitle": "《巴黎圣母院》经典弗拉明戈舞剧",
      "zhaoImage": "zhao-poster-dance-notre-dame-de-paris.jpg",
      "zhaoProductId": "show-ticket"
    },
    "zhaoSlides": [
      {
        "zhaoTitle": "黑钻包厢 直达现场",
        "zhaoSubtitle": "周周更新",
        "zhaoDescription": "黑钻包厢活动介绍：专属席位、现场体验。当前为课程活动预览，无真实报名或抽奖资格。"
      },
      {
        "zhaoTitle": "把热爱 兑换成惊喜",
        "zhaoSubtitle": "会员专属 · 积分好礼",
        "zhaoDescription": "在积分商城体验本地兑换流程。所有积分和兑换记录仅保存在当前浏览器，不产生真实订单。"
      }
    ],
    "zhaoProducts": [
      {
        "zhaoId": "movie-discount",
        "zhaoCategory": "points",
        "zhaoTitle": "电影会员价 · 4元优惠券",
        "zhaoCost": 168,
        "zhaoLimit": 2,
        "zhaoTheme": "orange",
        "zhaoArtTitle": "大麦观影",
        "zhaoArtSubtitle": "好电影，更尽兴",
        "zhaoDescription": "电影立减4元优惠券演示，最多兑换2次。不会生成可在真实影院使用的券码。"
      },
      {
        "zhaoId": "show-ticket",
        "zhaoCategory": "points",
        "zhaoTitle": "经典舞剧 · 观演体验券",
        "zhaoCost": 480,
        "zhaoLimit": 1,
        "zhaoTheme": "pink",
        "zhaoArtTitle": "好戏登场",
        "zhaoArtSubtitle": "让热爱如期发生",
        "zhaoDescription": "演出体验券本地兑换演示，最多1次。不会生成真实门票，不保证实际席位。"
      },
      {
        "zhaoId": "music-gift",
        "zhaoCategory": "points",
        "zhaoTitle": "爱乐之城 · 音乐纪念卡",
        "zhaoCost": 120,
        "zhaoLimit": 2,
        "zhaoImage": "zhao-poster-music-la-la-land.jpg",
        "zhaoDescription": "音乐主题虚拟纪念卡，作为积分兑换练习使用，不寄送实物。"
      },
      {
        "zhaoId": "moon-card",
        "zhaoCategory": "points",
        "zhaoTitle": "私奔月球 · 星球纪念卡",
        "zhaoCost": 200,
        "zhaoLimit": 1,
        "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
        "zhaoDescription": "星球主题虚拟纪念卡，仅用于本地演示，不关联演出入场资格。"
      },
      {
        "zhaoId": "fan-anpu",
        "zhaoCategory": "fans",
        "zhaoTitle": "安溥 · 潮水箴言定制纪念卡",
        "zhaoCost": 260,
        "zhaoLimit": 1,
        "zhaoImage": "zhao-poster-concert-anpu-tide-zhuji.jpg",
        "zhaoDescription": "粉丝定制板块演示商品，不代表艺人授权的真实周边，不寄送实物。"
      },
      {
        "zhaoId": "fan-chun",
        "zhaoCategory": "fans",
        "zhaoTitle": "单依纯 · 纯妹妹定制纪念卡",
        "zhaoCost": 260,
        "zhaoLimit": 1,
        "zhaoImage": "zhao-poster-concert-shanyichun-chun-2-0-beijing.jpg",
        "zhaoDescription": "粉丝定制板块演示商品，不代表艺人授权的真实周边，不寄送实物。"
      }
    ]
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 13 Anonymous admin GET

```text
GET http://127.0.0.1:50473/api/admin/events
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "8a0b05b0-83aa-4fb8-9613-7712dff101b1"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 401
```json
{
  "code": 401,
  "message": "未登录",
  "data": null
}
```

断言：PASS HTTP 401；PASS Uniform envelope

## 13 Anonymous admin POST

```text
POST http://127.0.0.1:50473/api/admin/events
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "31d78308-9456-4b5c-a1a5-6eda22b869c1"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "0"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 401
```json
{
  "code": 401,
  "message": "未登录",
  "data": null
}
```

断言：PASS HTTP 401；PASS Uniform envelope

## 13 Anonymous admin PUT

```text
PUT http://127.0.0.1:50473/api/admin/events/anpu
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "4786959b-4fb2-4206-ac24-ca2d0ad51559"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "0"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 401
```json
{
  "code": 401,
  "message": "未登录",
  "data": null
}
```

断言：PASS HTTP 401；PASS Uniform envelope

## 13 Anonymous admin DELETE

```text
DELETE http://127.0.0.1:50473/api/admin/events/anpu
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "df6f673f-06f7-442d-bb07-1452fc0a85bc"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 401
```json
{
  "code": 401,
  "message": "未登录",
  "data": null
}
```

断言：PASS HTTP 401；PASS Uniform envelope

## 14 Anonymous stats

```text
GET http://127.0.0.1:50473/api/admin/stat/overview
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "7a755d8d-7ec7-4fa1-929d-e43f06cb236c"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 401
```json
{
  "code": 401,
  "message": "未登录",
  "data": null
}
```

断言：PASS HTTP 401；PASS Uniform envelope

## 15 Register

```text
POST http://127.0.0.1:50473/api/auth/register
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "7d522423-955c-4fb5-b73c-ff60a1475899"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "191"
  }
]
```

请求体：
```json
{
  "zhaoUsername": "zhao_user_d7b650da71ad",
  "zhaoPassword": "[REDACTED]",
  "zhaoEmail": "zhao_user_d7b650da71ad@example.invalid",
  "zhaoDisplayName": "阶段二测试用户"
}
```

实际响应：HTTP 201
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "0e2940c6-a746-46cc-aeb0-6db009faa6e9",
    "zhaoUsername": "zhao_user_d7b650da71ad",
    "zhaoEmail": "zhao_user_d7b650da71ad@example.invalid",
    "zhaoDisplayName": "阶段二测试用户",
    "zhaoRole": "user",
    "zhaoActive": true,
    "zhaoCreatedAt": "2026-12-14T11:24:14.111Z"
  }
}
```

断言：PASS HTTP 201；PASS Uniform envelope；PASS Registration cannot elevate role

## 16 Duplicate registration

```text
POST http://127.0.0.1:50473/api/auth/register
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "a67f1d1a-a5e7-4805-a0b5-e678f7ea5935"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "191"
  }
]
```

请求体：
```json
{
  "zhaoUsername": "zhao_user_d7b650da71ad",
  "zhaoPassword": "[REDACTED]",
  "zhaoEmail": "zhao_user_d7b650da71ad@example.invalid",
  "zhaoDisplayName": "阶段二测试用户"
}
```

实际响应：HTTP 409
```json
{
  "code": 409,
  "message": "用户名、邮箱、ID或名称已存在",
  "data": null
}
```

断言：PASS HTTP 409；PASS Uniform envelope

## 17 Reject role escalation

```text
POST http://127.0.0.1:50473/api/auth/register
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "981b9859-53d1-4340-97be-4db01b2b4007"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "210"
  }
]
```

请求体：
```json
{
  "zhaoUsername": "zhao_user_d7b650da71ad",
  "zhaoPassword": "[REDACTED]",
  "zhaoEmail": "zhao_user_d7b650da71ad@example.invalid",
  "zhaoDisplayName": "阶段二测试用户",
  "zhaoRole": "admin"
}
```

实际响应：HTTP 400
```json
{
  "code": 400,
  "message": "请求包含不允许的字段",
  "data": null
}
```

断言：PASS HTTP 400；PASS Uniform envelope

## 18 Wrong password

```text
POST http://127.0.0.1:50473/api/auth/login
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "c030aaac-5278-4fe0-b131-84771b6a3a00"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "79"
  }
]
```

请求体：
```json
{
  "zhaoUsername": "zhao_user_d7b650da71ad",
  "zhaoPassword": "[REDACTED]"
}
```

实际响应：HTTP 401
```json
{
  "code": 401,
  "message": "用户名或密码错误",
  "data": null
}
```

断言：PASS HTTP 401；PASS Uniform envelope

## 19 User login

```text
POST http://127.0.0.1:50473/api/auth/login
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "c2dbec88-bb0b-46fc-ba06-33925aab01cc"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "96"
  }
]
```

请求体：
```json
{
  "zhaoUsername": "zhao_user_d7b650da71ad",
  "zhaoPassword": "[REDACTED]"
}
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoToken": "[REDACTED]",
    "zhaoExpiresAt": 1797276254566,
    "zhaoUser": {
      "zhaoId": "0e2940c6-a746-46cc-aeb0-6db009faa6e9",
      "zhaoUsername": "zhao_user_d7b650da71ad",
      "zhaoEmail": "zhao_user_d7b650da71ad@example.invalid",
      "zhaoDisplayName": "阶段二测试用户",
      "zhaoRole": "user",
      "zhaoActive": true,
      "zhaoCreatedAt": "2026-12-14T11:24:14.111Z"
    }
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS Opaque token

## 20 Current user

```text
GET http://127.0.0.1:50473/api/me
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "d6a2f8c2-5d89-4c19-aed7-7d018adba15f"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "0e2940c6-a746-46cc-aeb0-6db009faa6e9",
    "zhaoUsername": "zhao_user_d7b650da71ad",
    "zhaoEmail": "zhao_user_d7b650da71ad@example.invalid",
    "zhaoDisplayName": "阶段二测试用户",
    "zhaoRole": "user",
    "zhaoActive": true,
    "zhaoCreatedAt": "2026-12-14T11:24:14.111Z"
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS No password fields

## 21 User denied admin

```text
GET http://127.0.0.1:50473/api/admin/users
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "ceb1e53b-7275-4d79-9318-61f64e9e3729"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 403
```json
{
  "code": 403,
  "message": "需要管理员权限",
  "data": null
}
```

断言：PASS HTTP 403；PASS Uniform envelope

## 22 User denied write

```text
POST http://127.0.0.1:50473/api/admin/events
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "0a240ead-fb49-4a48-9490-13cc6d91f064"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "2"
  }
]
```

请求体：
```json
{}
```

实际响应：HTTP 403
```json
{
  "code": 403,
  "message": "需要管理员权限",
  "data": null
}
```

断言：PASS HTTP 403；PASS Uniform envelope

## 23 Favorite

```text
POST http://127.0.0.1:50473/api/me/favorites
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "f9b2c63c-71bd-4e29-ad5a-5dd85349678f"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "22"
  }
]
```

请求体：
```json
{
  "zhaoEventId": "anpu"
}
```

实际响应：HTTP 201
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoEventId": "anpu",
    "zhaoFavorited": true
  }
}
```

断言：PASS HTTP 201；PASS Uniform envelope

## 24 Favorite idempotent

```text
POST http://127.0.0.1:50473/api/me/favorites
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "3305caba-ad76-4d01-828a-6687cf153fd0"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "22"
  }
]
```

请求体：
```json
{
  "zhaoEventId": "anpu"
}
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoEventId": "anpu",
    "zhaoFavorited": true
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 25 Favorite list

```text
GET http://127.0.0.1:50473/api/me/favorites
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "b44668d6-8f37-48a9-8199-866ffcf367d0"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoList": [
      {
        "zhaoId": "anpu",
        "zhaoCategory": "concert",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "安溥 to ebb “潮水箴言”演唱会",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-anpu-tide-zhuji.jpg",
        "zhaoPrice": 480,
        "zhaoCity": "诸暨",
        "zhaoVenue": "诸暨西施篮球中心",
        "zhaoDate": "2027-01-02",
        "zhaoDescription": "让声音像潮水一般涌来，与安溥相聚现场，听见那些与生活相互呼应的歌。",
        "zhaoBadge": ""
      }
    ],
    "zhaoTotal": 1
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS One user scoped favorite

## 26 Favorite delete

```text
DELETE http://127.0.0.1:50473/api/me/favorites/anpu
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "f4a470e2-f33e-412c-8e04-1adf27bbd6fa"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoEventId": "anpu",
    "zhaoFavorited": false
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 27 Admin login

```text
POST http://127.0.0.1:50473/api/auth/login
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "61286991-6141-4714-bf1c-452d8808613d"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "102"
  }
]
```

请求体：
```json
{
  "zhaoUsername": "zhao_admin_d7b650da71ad",
  "zhaoPassword": "[REDACTED]"
}
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoToken": "[REDACTED]",
    "zhaoExpiresAt": 1797276255314,
    "zhaoUser": {
      "zhaoId": "f5623196-458d-4227-bac2-e3ea1bb59312",
      "zhaoUsername": "zhao_admin_d7b650da71ad",
      "zhaoEmail": "zhao_admin_d7b650da71ad@example.invalid",
      "zhaoDisplayName": "项目管理员",
      "zhaoRole": "admin",
      "zhaoActive": true,
      "zhaoCreatedAt": "2026-12-14T11:24:12.404Z"
    }
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 28 Admin user list

```text
GET http://127.0.0.1:50473/api/admin/users?kw=%E9%98%B6%E6%AE%B5%E4%BA%8C&page=1&size=2
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "d348f525-7736-43d9-8797-d8fbfc601b1f"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoList": [
      {
        "zhaoId": "0e2940c6-a746-46cc-aeb0-6db009faa6e9",
        "zhaoUsername": "zhao_user_d7b650da71ad",
        "zhaoEmail": "zhao_user_d7b650da71ad@example.invalid",
        "zhaoDisplayName": "阶段二测试用户",
        "zhaoRole": "user",
        "zhaoActive": true,
        "zhaoCreatedAt": "2026-12-14T11:24:14.111Z"
      }
    ],
    "zhaoTotal": 1,
    "zhaoPage": 1,
    "zhaoSize": 2
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS No password leak in user list

## 29 Category create

```text
POST http://127.0.0.1:50473/api/admin/categories
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "a51c2d49-2c6d-4905-920d-e04bea1a1397"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "83"
  }
]
```

请求体：
```json
{
  "zhaoId": "zhao-cat-d7b650da71ad",
  "zhaoName": "zhao-cat-d7b650da71ad",
  "zhaoSort": 50
}
```

实际响应：HTTP 201
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-cat-d7b650da71ad",
    "zhaoName": "zhao-cat-d7b650da71ad",
    "zhaoSort": 50
  }
}
```

断言：PASS HTTP 201；PASS Uniform envelope

## 30 Category list search

```text
GET http://127.0.0.1:50473/api/admin/categories?kw=zhao-cat-d7b650da71ad&page=1&size=2
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "b88834fa-06f9-4c41-8461-0634c2f8e89d"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoList": [
      {
        "zhaoId": "zhao-cat-d7b650da71ad",
        "zhaoName": "zhao-cat-d7b650da71ad",
        "zhaoSort": 50
      }
    ],
    "zhaoTotal": 1,
    "zhaoPage": 1,
    "zhaoSize": 2
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS Search hits created category

## 31 Category update

```text
PUT http://127.0.0.1:50473/api/admin/categories/zhao-cat-d7b650da71ad
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "375591d8-30e8-4a05-88af-a92b9396fd9f"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "57"
  }
]
```

请求体：
```json
{
  "zhaoName": "zhao-cat-d7b650da71ad_edited",
  "zhaoSort": 60
}
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-cat-d7b650da71ad",
    "zhaoName": "zhao-cat-d7b650da71ad_edited",
    "zhaoSort": 60
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 32 Event create

```text
POST http://127.0.0.1:50473/api/admin/events
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "f8492f71-5a35-4e15-9712-a8add1d2d106"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "418"
  }
]
```

请求体：
```json
{
  "zhaoId": "zhao-event-d7b650da71ad",
  "zhaoCategory": "zhao-cat-d7b650da71ad",
  "zhaoVenueId": null,
  "zhaoKind": "event",
  "zhaoTitle": "阶段二接口测试演出",
  "zhaoTag": "测试演出",
  "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
  "zhaoPrice": 123,
  "zhaoCity": "大连",
  "zhaoVenue": "虚构测试场馆",
  "zhaoDate": "2027-01-01",
  "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。"
}
```

实际响应：HTTP 201
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-event-d7b650da71ad",
    "zhaoCategory": "zhao-cat-d7b650da71ad",
    "zhaoVenueId": null,
    "zhaoKind": "event",
    "zhaoTitle": "阶段二接口测试演出",
    "zhaoTag": "测试演出",
    "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
    "zhaoPrice": 123,
    "zhaoCity": "大连",
    "zhaoVenue": "虚构测试场馆",
    "zhaoDate": "2027-01-01",
    "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。",
    "zhaoBadge": ""
  }
}
```

断言：PASS HTTP 201；PASS Uniform envelope

## 33 Public reads created event

```text
GET http://127.0.0.1:50473/api/events/zhao-event-d7b650da71ad
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "20841ec3-78b4-49dc-8b2e-3f88918acec4"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-event-d7b650da71ad",
    "zhaoCategory": "zhao-cat-d7b650da71ad",
    "zhaoVenueId": null,
    "zhaoKind": "event",
    "zhaoTitle": "阶段二接口测试演出",
    "zhaoTag": "测试演出",
    "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
    "zhaoPrice": 123,
    "zhaoCity": "大连",
    "zhaoVenue": "虚构测试场馆",
    "zhaoDate": "2027-01-01",
    "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。",
    "zhaoBadge": ""
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS SQLite inserted price

## 34 Home observes write

```text
GET http://127.0.0.1:50473/api/home
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "d8f10da9-26c8-4e34-aa8f-c5722520e7df"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoMeta": {
      "zhaoAuthor": "赵士渤",
      "zhaoStudentId": "24001050205",
      "zhaoDate": "2026-12-14",
      "zhaoNotice": "课程演示数据，非实时票务信息"
    },
    "zhaoCities": [
      "大连",
      "北京",
      "上海",
      "广州",
      "深圳",
      "杭州",
      "成都",
      "福州"
    ],
    "zhaoPromotions": {
      "zhaoTicketId": "samans",
      "zhaoSaleId": "music-moon"
    },
    "zhaoEvents": [
      {
        "zhaoId": "deyunshe",
        "zhaoCategory": "crosstalk",
        "zhaoVenueId": "dalian-sports",
        "zhaoKind": "event",
        "zhaoTitle": "“三十而立 岁月流金”2026德云社相声专场",
        "zhaoTag": "相声",
        "zhaoImage": "zhao-poster-crosstalk-deyunshe-dalian.jpg",
        "zhaoPrice": 199,
        "zhaoCity": "大连",
        "zhaoVenue": "大连体育中心",
        "zhaoDate": "2026-12-28",
        "zhaoDescription": "熟悉的包袱，全新的欢笑。和喜爱的相声演员一起，在岁末收获一场轻松愉快的现场体验。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "vienna",
        "zhaoCategory": "music",
        "zhaoVenueId": "dalian-theatre",
        "zhaoKind": "event",
        "zhaoTitle": "【限时早鸟折扣】奥地利维也纳新年之声交响音乐会",
        "zhaoTag": "音乐会",
        "zhaoImage": "zhao-poster-music-vienna-new-year.jpg",
        "zhaoPrice": 100,
        "zhaoCity": "大连",
        "zhaoVenue": "大连国际会议中心大剧院",
        "zhaoDate": "2027-01-01",
        "zhaoDescription": "以悠扬的交响乐迎接新年，在经典旋律中感受音乐带来的温暖与力量。",
        "zhaoBadge": "折起"
      },
      {
        "zhaoId": "anpu",
        "zhaoCategory": "concert",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "安溥 to ebb “潮水箴言”演唱会",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-anpu-tide-zhuji.jpg",
        "zhaoPrice": 480,
        "zhaoCity": "诸暨",
        "zhaoVenue": "诸暨西施篮球中心",
        "zhaoDate": "2027-01-02",
        "zhaoDescription": "让声音像潮水一般涌来，与安溥相聚现场，听见那些与生活相互呼应的歌。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "notre-dame",
        "zhaoCategory": "dance",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "西班牙弗拉明戈经典舞剧《巴黎圣母院》",
        "zhaoTag": "舞剧",
        "zhaoImage": "zhao-poster-dance-notre-dame-de-paris.jpg",
        "zhaoPrice": 68,
        "zhaoCity": "大连",
        "zhaoVenue": "大连开发区大剧院",
        "zhaoDate": "2026-12-26",
        "zhaoDescription": "以充满张力的弗拉明戈舞步，演绎经典文学中的命运、爱与勇气。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "music-moon",
        "zhaoCategory": "concert",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "【2027私奔月球计划】流行摇滚民谣跨年音乐现场",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
        "zhaoPrice": 49,
        "zhaoCity": "大连",
        "zhaoVenue": "城市音乐现场",
        "zhaoDate": "2026-12-31",
        "zhaoDescription": "把地球的烦恼暂时留在身后，和朋友一起奔赴充满想象力的跨年音乐现场。",
        "zhaoBadge": "超值"
      },
      {
        "zhaoId": "la-la-land",
        "zhaoCategory": "music",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "《爱乐之城》浪漫旋律金曲音乐会",
        "zhaoTag": "音乐会",
        "zhaoImage": "zhao-poster-music-la-la-land.jpg",
        "zhaoPrice": 180,
        "zhaoCity": "大连",
        "zhaoVenue": "大连连艺剧院",
        "zhaoDate": "2026-12-20",
        "zhaoDescription": "重温电影中的动人旋律，让爵士与浪漫在这个冬夜相遇。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "samans",
        "zhaoCategory": "live",
        "zhaoVenueId": "dalian-hertz",
        "zhaoKind": "event",
        "zhaoTitle": "大连 · 萨满乐队20周年巡演第2季",
        "zhaoTag": "Livehouse",
        "zhaoImage": "zhao-poster-live-the-samans-resource-season-2.jpg",
        "zhaoPrice": 168,
        "zhaoCity": "大连",
        "zhaoVenue": "赫兹空间（佳兆业店）",
        "zhaoDate": "2026-12-25",
        "zhaoDescription": "萨满乐队二十周年 RE:SOURCE 复原巡演，与乐迷一起重返热烈现场。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "shanyichun",
        "zhaoCategory": "concert",
        "zhaoVenueId": "beijing-stadium",
        "zhaoKind": "event",
        "zhaoTitle": "单依纯「纯妹妹2.0」演唱会·北京站",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-shanyichun-chun-2-0-beijing.jpg",
        "zhaoPrice": 380,
        "zhaoCity": "北京",
        "zhaoVenue": "国家体育馆",
        "zhaoDate": "2026-12-18",
        "zhaoDescription": "在细腻的歌声里，收藏一次独属于现场的感动。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "hong-kong",
        "zhaoCategory": "concert",
        "zhaoVenueId": "dalian-club",
        "zhaoKind": "event",
        "zhaoTitle": "声声不息 · 港乐经典金曲演唱会",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-music-hong-kong-classics.jpg",
        "zhaoPrice": 128,
        "zhaoCity": "大连",
        "zhaoVenue": "大连人民文化俱乐部",
        "zhaoDate": "2026-12-27",
        "zhaoDescription": "那些陪伴成长的粤语旋律，将在现场再度响起。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "shallowend",
        "zhaoCategory": "live",
        "zhaoVenueId": "dalian-hertz",
        "zhaoKind": "event",
        "zhaoTitle": "浅水 SHALLOWEND「容器」巡演·大连站",
        "zhaoTag": "Livehouse",
        "zhaoImage": "zhao-poster-live-shallowend-rongqi-dalian.jpg",
        "zhaoPrice": 120,
        "zhaoCity": "大连",
        "zhaoVenue": "赫兹空间（佳兆业店）",
        "zhaoDate": "2026-12-18",
        "zhaoDescription": "在器乐与人声交织的空间里，找到属于自己的共鸣。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "hour25",
        "zhaoCategory": "concert",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "跨年演唱会 · 第25小时",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-kuanian-di25xiaoshi.jpg",
        "zhaoPrice": 99,
        "zhaoCity": "大连",
        "zhaoVenue": "城市音乐现场",
        "zhaoDate": "2026-12-31",
        "zhaoDescription": "在新旧交替的一刻，用一场音乐会延长相聚的时光。",
        "zhaoBadge": ""
      },
      {
        "zhaoId": "zhao-event-d7b650da71ad",
        "zhaoCategory": "zhao-cat-d7b650da71ad",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "阶段二接口测试演出",
        "zhaoTag": "测试演出",
        "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
        "zhaoPrice": 123,
        "zhaoCity": "大连",
        "zhaoVenue": "虚构测试场馆",
        "zhaoDate": "2027-01-01",
        "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。",
        "zhaoBadge": ""
      }
    ],
    "zhaoMovies": [
      {
        "zhaoId": "avengers",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "复仇者联盟 5",
        "zhaoTag": "IMAX 2D",
        "zhaoImage": "zhao-poster-movie-avengers-5.jpg",
        "zhaoPrice": 0,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoDescription": "超级英雄再次集结。该条目使用用户提供海报，仅作课程页面展示，不代表真实上映与预售信息。",
        "zhaoBadge": "已领券",
        "zhaoAction": "预售",
        "zhaoPresale": true,
        "zhaoWant": "167.9 万想看"
      },
      {
        "zhaoId": "wangjunkai",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "王俊凯“当·潮”",
        "zhaoTag": "CINITY",
        "zhaoImage": "zhao-poster-concert-wangjunkai-kuanian.jpg",
        "zhaoPrice": 0,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoDescription": "王俊凯跨年现场特别影像展示。为对照参考图的电影区域排版使用此海报，不代表真实院线影片。",
        "zhaoBadge": "特惠",
        "zhaoAction": "购票"
      },
      {
        "zhaoId": "les-miserables",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "悲惨世界",
        "zhaoTag": "铂金·买一赠一",
        "zhaoImage": "zhao-poster-movie-les-miserables.jpg",
        "zhaoPrice": 0,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoDescription": "雨果经典故事的银幕呈现，在命运交织的故事里感受人性的微光。",
        "zhaoBadge": "19.9元起",
        "zhaoAction": "购票"
      },
      {
        "zhaoId": "hidden-love",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "偷偷藏不住",
        "zhaoTag": "铂金·买一赠一",
        "zhaoImage": "zhao-poster-movie-hidden-love.jpg",
        "zhaoPrice": 0,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoDescription": "关于青春与暗恋的温暖故事。海报与影片信息用于课程演示。",
        "zhaoBadge": "特惠",
        "zhaoAction": "购票"
      },
      {
        "zhaoId": "clayface",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "泥面人",
        "zhaoTag": "特惠",
        "zhaoImage": "zhao-poster-movie-clayface.jpg",
        "zhaoPrice": 0,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoDescription": "光影之下，真实与伪装的边界渐渐模糊。海报与影片信息用于课程演示。",
        "zhaoBadge": "",
        "zhaoAction": "购票"
      }
    ]
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS Home uses same DB

## 35 Event update

```text
PUT http://127.0.0.1:50473/api/admin/events/zhao-event-d7b650da71ad
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "36200939-8f6b-4ad5-b17f-95270d162759"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "419"
  }
]
```

请求体：
```json
{
  "zhaoId": "zhao-event-d7b650da71ad",
  "zhaoCategory": "zhao-cat-d7b650da71ad",
  "zhaoVenueId": null,
  "zhaoKind": "event",
  "zhaoTitle": "阶段二接口测试演出",
  "zhaoTag": "测试演出",
  "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
  "zhaoPrice": 89.9,
  "zhaoCity": "大连",
  "zhaoVenue": "虚构测试场馆",
  "zhaoDate": "2027-01-01",
  "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。"
}
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-event-d7b650da71ad",
    "zhaoCategory": "zhao-cat-d7b650da71ad",
    "zhaoVenueId": null,
    "zhaoKind": "event",
    "zhaoTitle": "阶段二接口测试演出",
    "zhaoTag": "测试演出",
    "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
    "zhaoPrice": 89.9,
    "zhaoCity": "大连",
    "zhaoVenue": "虚构测试场馆",
    "zhaoDate": "2027-01-01",
    "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。",
    "zhaoBadge": ""
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 36 Event list search

```text
GET http://127.0.0.1:50473/api/admin/events?kw=%E9%98%B6%E6%AE%B5%E4%BA%8C%E6%8E%A5%E5%8F%A3&page=1&size=2
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "be09c21c-de67-4857-89d5-19fead088b9f"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoList": [
      {
        "zhaoId": "zhao-event-d7b650da71ad",
        "zhaoCategory": "zhao-cat-d7b650da71ad",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "阶段二接口测试演出",
        "zhaoTag": "测试演出",
        "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
        "zhaoPrice": 89.9,
        "zhaoCity": "大连",
        "zhaoVenue": "虚构测试场馆",
        "zhaoDate": "2027-01-01",
        "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。",
        "zhaoBadge": ""
      }
    ],
    "zhaoTotal": 1,
    "zhaoPage": 1,
    "zhaoSize": 2
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS Updated cents preserved

## 37 FK prevents category delete

```text
DELETE http://127.0.0.1:50473/api/admin/categories/zhao-cat-d7b650da71ad
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "6c8274d7-b993-4602-bdb9-c8ed621e6bb3"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 409
```json
{
  "code": 409,
  "message": "记录仍被引用，不能删除或修改关联",
  "data": null
}
```

断言：PASS HTTP 409；PASS Uniform envelope

## 38 Venue create

```text
POST http://127.0.0.1:50473/api/admin/venues
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "17972e19-ef52-4100-8feb-b93875188c02"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "368"
  }
]
```

请求体：
```json
{
  "zhaoId": "zhao-venue-d7b650da71ad",
  "zhaoType": "venue",
  "zhaoName": "阶段二虚构测试场馆",
  "zhaoCity": "大连",
  "zhaoDistrict": "中山区",
  "zhaoBrand": "测试剧院",
  "zhaoAddress": "虚构测试地址",
  "zhaoDistance": 1.2,
  "zhaoPrice": 10,
  "zhaoOffers": [],
  "zhaoServices": [
    "可停车"
  ],
  "zhaoDescription": "仅用于阶段二隔离接口测试",
  "zhaoHours": "演示时间"
}
```

实际响应：HTTP 201
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-venue-d7b650da71ad",
    "zhaoType": "venue",
    "zhaoName": "阶段二虚构测试场馆",
    "zhaoCity": "大连",
    "zhaoDistrict": "中山区",
    "zhaoBrand": "测试剧院",
    "zhaoAddress": "虚构测试地址",
    "zhaoDistance": 1.2,
    "zhaoPrice": 10,
    "zhaoRecommended": false,
    "zhaoOffers": [],
    "zhaoServices": [
      "可停车"
    ],
    "zhaoDescription": "仅用于阶段二隔离接口测试",
    "zhaoHours": "演示时间"
  }
}
```

断言：PASS HTTP 201；PASS Uniform envelope

## 39 Venue update

```text
PUT http://127.0.0.1:50473/api/admin/venues/zhao-venue-d7b650da71ad
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "24ce43a9-253c-4f49-a268-a24b71723782"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "370"
  }
]
```

请求体：
```json
{
  "zhaoId": "zhao-venue-d7b650da71ad",
  "zhaoType": "venue",
  "zhaoName": "阶段二虚构测试场馆",
  "zhaoCity": "大连",
  "zhaoDistrict": "中山区",
  "zhaoBrand": "测试剧院",
  "zhaoAddress": "虚构测试地址",
  "zhaoDistance": 1.2,
  "zhaoPrice": 15.5,
  "zhaoOffers": [],
  "zhaoServices": [
    "可停车"
  ],
  "zhaoDescription": "仅用于阶段二隔离接口测试",
  "zhaoHours": "演示时间"
}
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-venue-d7b650da71ad",
    "zhaoType": "venue",
    "zhaoName": "阶段二虚构测试场馆",
    "zhaoCity": "大连",
    "zhaoDistrict": "中山区",
    "zhaoBrand": "测试剧院",
    "zhaoAddress": "虚构测试地址",
    "zhaoDistance": 1.2,
    "zhaoPrice": 15.5,
    "zhaoRecommended": false,
    "zhaoOffers": [],
    "zhaoServices": [
      "可停车"
    ],
    "zhaoDescription": "仅用于阶段二隔离接口测试",
    "zhaoHours": "演示时间"
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 40 Venue list search

```text
GET http://127.0.0.1:50473/api/admin/venues?kw=%E9%98%B6%E6%AE%B5%E4%BA%8C%E8%99%9A%E6%9E%84&page=1&size=2
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "e3bc7c10-f3d4-4753-abd2-3c5fc1d8c4dc"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoList": [
      {
        "zhaoId": "zhao-venue-d7b650da71ad",
        "zhaoType": "venue",
        "zhaoName": "阶段二虚构测试场馆",
        "zhaoCity": "大连",
        "zhaoDistrict": "中山区",
        "zhaoBrand": "测试剧院",
        "zhaoAddress": "虚构测试地址",
        "zhaoDistance": 1.2,
        "zhaoPrice": 15.5,
        "zhaoRecommended": false,
        "zhaoOffers": [],
        "zhaoServices": [
          "可停车"
        ],
        "zhaoDescription": "仅用于阶段二隔离接口测试",
        "zhaoHours": "演示时间"
      }
    ],
    "zhaoTotal": 1,
    "zhaoPage": 1,
    "zhaoSize": 2
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS Venue searchable

## 41 Link event venue

```text
PUT http://127.0.0.1:50473/api/admin/events/zhao-event-d7b650da71ad
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "9a09c18b-248a-4886-9774-a830c8e2a358"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "439"
  }
]
```

请求体：
```json
{
  "zhaoId": "zhao-event-d7b650da71ad",
  "zhaoCategory": "zhao-cat-d7b650da71ad",
  "zhaoVenueId": "zhao-venue-d7b650da71ad",
  "zhaoKind": "event",
  "zhaoTitle": "阶段二接口测试演出",
  "zhaoTag": "测试演出",
  "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
  "zhaoPrice": 123,
  "zhaoCity": "大连",
  "zhaoVenue": "虚构测试场馆",
  "zhaoDate": "2027-01-01",
  "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。"
}
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-event-d7b650da71ad",
    "zhaoCategory": "zhao-cat-d7b650da71ad",
    "zhaoVenueId": "zhao-venue-d7b650da71ad",
    "zhaoKind": "event",
    "zhaoTitle": "阶段二接口测试演出",
    "zhaoTag": "测试演出",
    "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
    "zhaoPrice": 123,
    "zhaoCity": "大连",
    "zhaoVenue": "虚构测试场馆",
    "zhaoDate": "2027-01-01",
    "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。",
    "zhaoBadge": ""
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 42 FK prevents venue delete

```text
DELETE http://127.0.0.1:50473/api/admin/venues/zhao-venue-d7b650da71ad
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "ef650574-6e83-4f5c-98e9-446896f268a6"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 409
```json
{
  "code": 409,
  "message": "记录仍被引用，不能删除或修改关联",
  "data": null
}
```

断言：PASS HTTP 409；PASS Uniform envelope

## 43 Unlink event venue

```text
PUT http://127.0.0.1:50473/api/admin/events/zhao-event-d7b650da71ad
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "3bc0d0ec-6b4f-4844-91b1-42120b1e4918"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "418"
  }
]
```

请求体：
```json
{
  "zhaoId": "zhao-event-d7b650da71ad",
  "zhaoCategory": "zhao-cat-d7b650da71ad",
  "zhaoVenueId": null,
  "zhaoKind": "event",
  "zhaoTitle": "阶段二接口测试演出",
  "zhaoTag": "测试演出",
  "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
  "zhaoPrice": 123,
  "zhaoCity": "大连",
  "zhaoVenue": "虚构测试场馆",
  "zhaoDate": "2027-01-01",
  "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。"
}
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-event-d7b650da71ad",
    "zhaoCategory": "zhao-cat-d7b650da71ad",
    "zhaoVenueId": null,
    "zhaoKind": "event",
    "zhaoTitle": "阶段二接口测试演出",
    "zhaoTag": "测试演出",
    "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
    "zhaoPrice": 123,
    "zhaoCity": "大连",
    "zhaoVenue": "虚构测试场馆",
    "zhaoDate": "2027-01-01",
    "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。",
    "zhaoBadge": ""
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 44 Venue delete

```text
DELETE http://127.0.0.1:50473/api/admin/venues/zhao-venue-d7b650da71ad
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "0557d460-1aa4-40bb-be30-3bbce69e5c88"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-venue-d7b650da71ad",
    "zhaoDeleted": true
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 45 User create

```text
POST http://127.0.0.1:50473/api/admin/users
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "9544b94b-f368-4422-83f3-76f8ebd53037"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "215"
  }
]
```

请求体：
```json
{
  "zhaoUsername": "zhao_managed_d7b650da71ad",
  "zhaoPassword": "[REDACTED]",
  "zhaoEmail": "zhao_managed_d7b650da71ad@example.invalid",
  "zhaoDisplayName": "待管理测试用户",
  "zhaoRole": "user"
}
```

实际响应：HTTP 201
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "e2f48904-da06-45eb-8260-890c86ad7851",
    "zhaoUsername": "zhao_managed_d7b650da71ad",
    "zhaoEmail": "zhao_managed_d7b650da71ad@example.invalid",
    "zhaoDisplayName": "待管理测试用户",
    "zhaoRole": "user",
    "zhaoActive": true,
    "zhaoCreatedAt": "2026-12-14T11:24:16.935Z"
  }
}
```

断言：PASS HTTP 201；PASS Uniform envelope

## 46 Managed user login

```text
POST http://127.0.0.1:50473/api/auth/login
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "66823bbc-8dde-422f-82af-0564ab85eb77"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "99"
  }
]
```

请求体：
```json
{
  "zhaoUsername": "zhao_managed_d7b650da71ad",
  "zhaoPassword": "[REDACTED]"
}
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoToken": "[REDACTED]",
    "zhaoExpiresAt": 1797276257057,
    "zhaoUser": {
      "zhaoId": "e2f48904-da06-45eb-8260-890c86ad7851",
      "zhaoUsername": "zhao_managed_d7b650da71ad",
      "zhaoEmail": "zhao_managed_d7b650da71ad@example.invalid",
      "zhaoDisplayName": "待管理测试用户",
      "zhaoRole": "user",
      "zhaoActive": true,
      "zhaoCreatedAt": "2026-12-14T11:24:16.935Z"
    }
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 47 Disable managed user

```text
PUT http://127.0.0.1:50473/api/admin/users/e2f48904-da06-45eb-8260-890c86ad7851
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "4c7da766-1b83-4728-8f12-58e8e4f03f5e"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "62"
  }
]
```

请求体：
```json
{
  "zhaoDisplayName": "已修改测试用户",
  "zhaoActive": false
}
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "e2f48904-da06-45eb-8260-890c86ad7851",
    "zhaoUsername": "zhao_managed_d7b650da71ad",
    "zhaoEmail": "zhao_managed_d7b650da71ad@example.invalid",
    "zhaoDisplayName": "已修改测试用户",
    "zhaoRole": "user",
    "zhaoActive": false,
    "zhaoCreatedAt": "2026-12-14T11:24:16.935Z"
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 48 Disabled session revoked

```text
GET http://127.0.0.1:50473/api/me
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "a277236c-065e-4499-888e-a3a727a87fab"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 401
```json
{
  "code": 401,
  "message": "登录已失效",
  "data": null
}
```

断言：PASS HTTP 401；PASS Uniform envelope

## 49 Disabled user login denied

```text
POST http://127.0.0.1:50473/api/auth/login
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "9aa6b19c-c77e-49cb-b954-98a3c49c073f"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "99"
  }
]
```

请求体：
```json
{
  "zhaoUsername": "zhao_managed_d7b650da71ad",
  "zhaoPassword": "[REDACTED]"
}
```

实际响应：HTTP 401
```json
{
  "code": 401,
  "message": "用户名或密码错误",
  "data": null
}
```

断言：PASS HTTP 401；PASS Uniform envelope

## 50 User detail safe

```text
GET http://127.0.0.1:50473/api/admin/users/e2f48904-da06-45eb-8260-890c86ad7851
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "e8dac3a7-62f8-467e-9977-cad1c97d18b6"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "e2f48904-da06-45eb-8260-890c86ad7851",
    "zhaoUsername": "zhao_managed_d7b650da71ad",
    "zhaoEmail": "zhao_managed_d7b650da71ad@example.invalid",
    "zhaoDisplayName": "已修改测试用户",
    "zhaoRole": "user",
    "zhaoActive": false,
    "zhaoCreatedAt": "2026-12-14T11:24:16.935Z"
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS User update reflected

## 51 User delete

```text
DELETE http://127.0.0.1:50473/api/admin/users/e2f48904-da06-45eb-8260-890c86ad7851
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "30583232-9f0d-4053-a330-b67cb408c609"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "e2f48904-da06-45eb-8260-890c86ad7851",
    "zhaoDeleted": true
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 52 Deleted user missing

```text
GET http://127.0.0.1:50473/api/admin/users/e2f48904-da06-45eb-8260-890c86ad7851
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "019d4c4c-fc23-4a73-b506-4e186827283c"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 404
```json
{
  "code": 404,
  "message": "记录不存在",
  "data": null
}
```

断言：PASS HTTP 404；PASS Uniform envelope

## 53 Cannot demote self

```text
PUT http://127.0.0.1:50473/api/admin/users/f5623196-458d-4227-bac2-e3ea1bb59312
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "885bc458-f0c0-4cd8-9ce2-05c8908d94bf"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "19"
  }
]
```

请求体：
```json
{
  "zhaoRole": "user"
}
```

实际响应：HTTP 403
```json
{
  "code": 403,
  "message": "不能禁用或降级当前管理员",
  "data": null
}
```

断言：PASS HTTP 403；PASS Uniform envelope

## 54 Cannot delete self

```text
DELETE http://127.0.0.1:50473/api/admin/users/f5623196-458d-4227-bac2-e3ea1bb59312
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "b5503136-3288-4cd9-b9ac-d12d7969fcbc"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 403
```json
{
  "code": 403,
  "message": "不能删除当前管理员",
  "data": null
}
```

断言：PASS HTTP 403；PASS Uniform envelope

## 55 Real statistics

```text
GET http://127.0.0.1:50473/api/admin/stat/overview
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "24bf447f-d0f5-4243-bae5-e282fbd0c0db"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoUsers": 8,
    "zhaoCategories": [
      {
        "zhaoId": "concert",
        "zhaoName": "演唱会",
        "zhaoCount": 5
      },
      {
        "zhaoId": "theater",
        "zhaoName": "话剧音乐剧",
        "zhaoCount": 0
      },
      {
        "zhaoId": "movie",
        "zhaoName": "电影",
        "zhaoCount": 5
      },
      {
        "zhaoId": "park",
        "zhaoName": "景点乐园",
        "zhaoCount": 0
      },
      {
        "zhaoId": "sport",
        "zhaoName": "体育电竞",
        "zhaoCount": 0
      },
      {
        "zhaoId": "festival",
        "zhaoName": "音乐节",
        "zhaoCount": 0
      },
      {
        "zhaoId": "live",
        "zhaoName": "Livehouse",
        "zhaoCount": 2
      },
      {
        "zhaoId": "dance",
        "zhaoName": "舞蹈舞剧",
        "zhaoCount": 1
      },
      {
        "zhaoId": "crosstalk",
        "zhaoName": "相声曲艺",
        "zhaoCount": 1
      },
      {
        "zhaoId": "music",
        "zhaoName": "音乐会",
        "zhaoCount": 2
      },
      {
        "zhaoId": "zhao-cat-d7b650da71ad",
        "zhaoName": "zhao-cat-d7b650da71ad_edited",
        "zhaoCount": 1
      }
    ],
    "zhaoEvents": 17,
    "zhaoVenues": 12,
    "zhaoCategoryCount": 11,
    "zhaoTotals": {
      "zhaoUsers": 8,
      "zhaoCategories": 11,
      "zhaoEvents": 17,
      "zhaoVenues": 12
    }
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS Counts reflect inserts

## 56 Event delete

```text
DELETE http://127.0.0.1:50473/api/admin/events/zhao-event-d7b650da71ad
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "36bb10bd-461c-4804-a72a-6045f42a1a9d"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-event-d7b650da71ad",
    "zhaoDeleted": true
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 57 Event now missing

```text
GET http://127.0.0.1:50473/api/events/zhao-event-d7b650da71ad
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "16baa9d2-7cd1-4ae0-82ce-5c9ed894b615"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 404
```json
{
  "code": 404,
  "message": "演出不存在",
  "data": null
}
```

断言：PASS HTTP 404；PASS Uniform envelope

## 58 Category delete

```text
DELETE http://127.0.0.1:50473/api/admin/categories/zhao-cat-d7b650da71ad
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "d6336882-4a93-4acd-b7c0-ff5dd86ccdd9"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-cat-d7b650da71ad",
    "zhaoDeleted": true
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 59 Bad pagination

```text
GET http://127.0.0.1:50473/api/events?page=0
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "5f73edcb-3eff-4839-8717-d9c21ca6affd"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 400
```json
{
  "code": 400,
  "message": "page应为1–1000000，size应为1–50",
  "data": null
}
```

断言：PASS HTTP 400；PASS Uniform envelope

## 60 Bad venue sort

```text
GET http://127.0.0.1:50473/api/venues?sort=unsafe
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "201126e9-5220-4ffd-9aaa-acd323c1cedc"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 400
```json
{
  "code": 400,
  "message": "sort参数无效",
  "data": null
}
```

断言：PASS HTTP 400；PASS Uniform envelope

## 61 SQL injection treated as text

```text
GET http://127.0.0.1:50473/api/events/search?kw=%27%20OR%201%3D1--
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "05a445cd-b3a6-4b44-81dd-4105f1f0481d"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoList": [],
    "zhaoTotal": 0,
    "zhaoPage": 1,
    "zhaoSize": 10
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope；PASS No injected rows

## 62 Invalid foreign key

```text
POST http://127.0.0.1:50473/api/admin/events
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "799ab8c4-a271-4160-89c2-17b5a8bdc86e"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "413"
  }
]
```

请求体：
```json
{
  "zhaoId": "zhao-event-d7b650da71ad",
  "zhaoCategory": "missing-category",
  "zhaoVenueId": null,
  "zhaoKind": "event",
  "zhaoTitle": "阶段二接口测试演出",
  "zhaoTag": "测试演出",
  "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
  "zhaoPrice": 123,
  "zhaoCity": "大连",
  "zhaoVenue": "虚构测试场馆",
  "zhaoDate": "2027-01-01",
  "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。"
}
```

实际响应：HTTP 400
```json
{
  "code": 400,
  "message": "分类不存在",
  "data": null
}
```

断言：PASS HTTP 400；PASS Uniform envelope

## 63 Bad date

```text
POST http://127.0.0.1:50473/api/admin/events
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "dcb9f0c3-605e-42c7-8b48-81a6fa231e1a"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "404"
  }
]
```

请求体：
```json
{
  "zhaoId": "zhao-event-d7b650da71ad",
  "zhaoCategory": "concert",
  "zhaoVenueId": null,
  "zhaoKind": "event",
  "zhaoTitle": "阶段二接口测试演出",
  "zhaoTag": "测试演出",
  "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
  "zhaoPrice": 123,
  "zhaoCity": "大连",
  "zhaoVenue": "虚构测试场馆",
  "zhaoDate": "2026-02-30",
  "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。"
}
```

实际响应：HTTP 400
```json
{
  "code": 400,
  "message": "日期须为有效YYYY-MM-DD或null",
  "data": null
}
```

断言：PASS HTTP 400；PASS Uniform envelope

## 64 Bad local image

```text
POST http://127.0.0.1:50473/api/admin/events
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "f1adc587-7699-452f-b919-1b877ea43a34"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "374"
  }
]
```

请求体：
```json
{
  "zhaoId": "zhao-event-d7b650da71ad",
  "zhaoCategory": "concert",
  "zhaoVenueId": null,
  "zhaoKind": "event",
  "zhaoTitle": "阶段二接口测试演出",
  "zhaoTag": "测试演出",
  "zhaoImage": "../secret.png",
  "zhaoPrice": 123,
  "zhaoCity": "大连",
  "zhaoVenue": "虚构测试场馆",
  "zhaoDate": "2027-01-01",
  "zhaoDescription": "这是数据库接口的隔离测试数据，不是真实演出。"
}
```

实际响应：HTTP 400
```json
{
  "code": 400,
  "message": "必须使用已存在的本地图片文件名",
  "data": null
}
```

断言：PASS HTTP 400；PASS Uniform envelope

## 65 Malformed JSON

```text
POST http://127.0.0.1:50473/api/auth/register
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "e5e31f8e-889f-4b41-a21f-240a8e10a077"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "1"
  }
]
```

请求体：
```json
"{"
```

实际响应：HTTP 400
```json
{
  "code": 400,
  "message": "JSON格式错误",
  "data": null
}
```

断言：PASS HTTP 400；PASS Uniform envelope

## 66 Anonymous account denied

```text
GET http://127.0.0.1:50473/api/me
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "405cc654-b913-4441-bb66-21f0c169cef2"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 401
```json
{
  "code": 401,
  "message": "未登录",
  "data": null
}
```

断言：PASS HTTP 401；PASS Uniform envelope

## 67 Logout

```text
POST http://127.0.0.1:50473/api/auth/logout
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "3d12721b-cfe1-4830-9df8-26b0e484858a"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  },
  {
    "zhaoKey": "Content-Length",
    "zhaoValue": "0"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 200
```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoLoggedOut": true
  }
}
```

断言：PASS HTTP 200；PASS Uniform envelope

## 68 Logged out session denied

```text
GET http://127.0.0.1:50473/api/me
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "Authorization",
    "zhaoValue": "[REDACTED]"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "c2033d62-cd21-4959-b13b-3ad8f6bd4299"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 401
```json
{
  "code": 401,
  "message": "登录已失效",
  "data": null
}
```

断言：PASS HTTP 401；PASS Uniform envelope

## 69 Unknown endpoint

```text
GET http://127.0.0.1:50473/api/no-such-route
```

请求头：
```json
[
  {
    "zhaoKey": "Content-Type",
    "zhaoValue": "application/json"
  },
  {
    "zhaoKey": "User-Agent",
    "zhaoValue": "PostmanRuntime/7.39.1"
  },
  {
    "zhaoKey": "Accept",
    "zhaoValue": "*/*"
  },
  {
    "zhaoKey": "Cache-Control",
    "zhaoValue": "no-cache"
  },
  {
    "zhaoKey": "Postman-Token",
    "zhaoValue": "aff29d76-ff20-4051-b2db-08d61386ee10"
  },
  {
    "zhaoKey": "Host",
    "zhaoValue": "127.0.0.1:50473"
  },
  {
    "zhaoKey": "Accept-Encoding",
    "zhaoValue": "gzip, deflate, br"
  },
  {
    "zhaoKey": "Connection",
    "zhaoValue": "keep-alive"
  }
]
```

请求体：
```json
null
```

实际响应：HTTP 404
```json
{
  "code": 404,
  "message": "接口不存在",
  "data": null
}
```

断言：PASS HTTP 404；PASS Uniform envelope

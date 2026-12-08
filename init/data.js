const sampleListings = [
  {
    "title": "Taj Mahal Heritage Villa",
    "description": "Experience the magic of the Taj Mahal right from your window. This elegant heritage villa in Agra offers traditional Mughlai hospitality, beautiful marble finishes, and a private terrace overlooking the gardens.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1585135497273-1a86b09fe70e?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 3500,
    "weekendPrice": 4200,
    "location": "Agra, Uttar Pradesh",
    "country": "India",
    "category": "Iconic Cities"
  },
  {
    "title": "Goa Beach House",
    "description": "A stunning beach villa steps away from the golden sands of Candolim. Featuring a private pool, breezy outdoor patio, and modern Goan architecture, it is perfect for sun seekers.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 5000,
    "weekendPrice": 6500,
    "location": "Candolim, Goa",
    "country": "India",
    "category": "Amazing pools"
  },
  {
    "title": "Munnar Tea Garden Dome",
    "description": "Nestled in the lush rolling tea hills of Munnar, this eco-friendly dome offers breathtaking views of the misty valleys. Wake up to the aroma of fresh tea leaves and enjoy pure mountain air.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 4500,
    "weekendPrice": 5000,
    "location": "Munnar, Kerala",
    "country": "India",
    "category": "Domes"
  },
  {
    "title": "Royal Udaipur Palace Suite",
    "description": "Live like royalty in a historic palace suite overlooking the pristine Lake Pichola. Adorned with traditional Rajasthani artwork, royal chandeliers, and a lakeside balcony.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 8000,
    "weekendPrice": 9500,
    "location": "Udaipur, Rajasthan",
    "country": "India",
    "category": "Castles"
  },
  {
    "title": "Himalayan Log Cabin",
    "description": "Escape to this rustic wooden cabin in the snow-capped hills of Manali. Enjoy cozy evenings by the fireplace, stunning pine forest views, and quick access to ski slopes.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 3000,
    "weekendPrice": 3500,
    "location": "Manali, Himachal Pradesh",
    "country": "India",
    "category": "Mountains"
  },
  {
    "title": "Luxury Alleppey Houseboat",
    "description": "Cruise through the serene backwaters of Kerala on a luxury private houseboat. Traditional design meets modern comfort, complete with an on-board chef preparing local delicacies.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 6000,
    "weekendPrice": 7200,
    "location": "Alappuzha, Kerala",
    "country": "India",
    "category": "Cruise"
  },
  {
    "title": "Jaisalmer Desert Glamping",
    "description": "Spend a magical night under the stars in a luxury tented camp nestled in the Sam Sand Dunes. Experience traditional Rajasthani music, dance, and a camel safari at sunset.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 3200,
    "weekendPrice": 3800,
    "location": "Jaisalmer, Rajasthan",
    "country": "India",
    "category": "Camping"
  },
  {
    "title": "Coorg Organic Coffee Farmstay",
    "description": "Reconnect with nature at this organic estate in Coorg. Explore spice plantations, enjoy fresh home-brewed coffee, and relax in a beautifully restored plantation bungalow.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1590001155093-a3c66ab0c3ff?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 2800,
    "weekendPrice": 3200,
    "location": "Madikeri, Karnataka",
    "country": "India",
    "category": "Farms"
  },
  {
    "title": "Cozy Beachfront Cottage",
    "description": "Escape to this charming beachfront cottage for a relaxing getaway. Enjoy stunning ocean views and easy access to the beach.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fHRyYXZlbHxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/1b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/1a.jpg"
      }
    ],
    "price": 1500,
    "location": "Malibu",
    "country": "United States",
    "category": "Camping"
  },
  {
    "title": "Modern Loft in Downtown",
    "description": "Stay in the heart of the city in this stylish loft apartment. Perfect for urban explorers!",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTh8fHRyYXZlbHxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/2b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/2a.jpg"
      }
    ],
    "price": 1200,
    "location": "New York City",
    "country": "United States",
    "category": "Trending"
  },
  {
    "title": "Mountain Retreat",
    "description": "Unplug and unwind in this peaceful mountain cabin. Surrounded by nature, it's a perfect place to recharge.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8aG90ZWxzfGVufDB8fDB8fHww&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/3b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/3a.jpg"
      }
    ],
    "price": 1000,
    "location": "Aspen",
    "country": "United States",
    "category": "Cruise"
  },
  {
    "title": "Historic Villa in Tuscany",
    "description": "Experience the charm of Tuscany in this beautifully restored villa. Explore the rolling hills and vineyards.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8aG90ZWxzfGVufDB8fDB8fHww&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/4b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/4a.jpg"
      }
    ],
    "price": 2500,
    "location": "Florence",
    "country": "Italy",
    "category": "Rooms"
  },
  {
    "title": "Secluded Treehouse Getaway",
    "description": "Live among the treetops in this unique treehouse retreat. A true nature lover's paradise.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTV8fGhvdGVsc3xlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/5b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/5a.jpg"
      }
    ],
    "price": 800,
    "location": "Portland",
    "country": "United States",
    "category": "Domes"
  },
  {
    "title": "Beachfront Paradise",
    "description": "Step out of your door onto the sandy beach. This beachfront condo offers the ultimate relaxation.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjB8fGhvdGVsc3xlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/6b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/6a.jpg"
      }
    ],
    "price": 2000,
    "location": "Cancun",
    "country": "Mexico",
    "category": "Camping"
  },
  {
    "title": "Rustic Cabin by the Lake",
    "description": "Spend your days fishing and kayaking on the serene lake. This cozy cabin is perfect for outdoor enthusiasts.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fG1vdW50YWlufGVufDB8fDB8fHww&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/7b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/7a.jpg"
      }
    ],
    "price": 900,
    "location": "Lake Tahoe",
    "country": "United States",
    "category": "Castles"
  },
  {
    "title": "Luxury Penthouse with City Views",
    "description": "Indulge in luxury living with panoramic city views from this stunning penthouse apartment.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1622396481328-9b1b78cdd9fd?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8c2t5JTIwdmFjYXRpb258ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/8b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/8a.jpg"
      }
    ],
    "price": 3500,
    "location": "Los Angeles",
    "country": "United States",
    "category": "Cruise"
  },
  {
    "title": "Ski-In/Ski-Out Chalet",
    "description": "Hit the slopes right from your doorstep in this ski-in/ski-out chalet in the Swiss Alps.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1502784444187-359ac186c5bb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fHNreSUyMHZhY2F0aW9ufGVufDB8fDB8fHww&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/9b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/9a.jpg"
      }
    ],
    "price": 3000,
    "location": "Verbier",
    "country": "Switzerland",
    "category": "Domes"
  },
  {
    "title": "Safari Lodge in the Serengeti",
    "description": "Experience the thrill of the wild in a comfortable safari lodge. Witness the Great Migration up close.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mjl8fG1vdW50YWlufGVufDB8fDB8fHww&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/10b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/10a.jpg"
      }
    ],
    "price": 4000,
    "location": "Serengeti National Park",
    "country": "Tanzania",
    "category": "Cruise"
  },
  {
    "title": "Historic Canal House",
    "description": "Stay in a piece of history in this beautifully preserved canal house in Amsterdam's iconic district.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8Y2FtcGluZ3xlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/11b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/11a.jpg"
      }
    ],
    "price": 1800,
    "location": "Amsterdam",
    "country": "Netherlands",
    "category": "Mountains"
  },
  {
    "title": "Private Island Retreat",
    "description": "Have an entire island to yourself for a truly exclusive and unforgettable vacation experience.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1618140052121-39fc6db33972?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8bG9kZ2V8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/12b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/12a.jpg"
      }
    ],
    "price": 10000,
    "location": "Fiji",
    "country": "Fiji",
    "category": "Farms"
  },
  {
    "title": "Charming Cottage in the Cotswolds",
    "description": "Escape to the picturesque Cotswolds in this quaint and charming cottage with a thatched roof.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1602088113235-229c19758e9f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8YmVhY2glMjB2YWNhdGlvbnxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/13b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/13a.jpg"
      }
    ],
    "price": 1200,
    "location": "Cotswolds",
    "country": "United Kingdom",
    "category": "Farms"
  },
  {
    "title": "Historic Brownstone in Boston",
    "description": "Step back in time in this elegant historic brownstone located in the heart of Boston.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1533619239233-6280475a633a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTR8fHNreSUyMHZhY2F0aW9ufGVufDB8fDB8fHww&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/14b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/14a.jpg"
      }
    ],
    "price": 2200,
    "location": "Boston",
    "country": "United States",
    "category": "Arctic"
  },
  {
    "title": "Beachfront Bungalow in Bali",
    "description": "Relax on the sandy shores of Bali in this beautiful beachfront bungalow with a private pool.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1602391833977-358a52198938?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MzJ8fGNhbXBpbmd8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/15b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/15a.jpg"
      }
    ],
    "price": 1800,
    "location": "Bali",
    "country": "Indonesia",
    "category": "Cruise"
  },
  {
    "title": "Mountain View Cabin in Banff",
    "description": "Enjoy breathtaking mountain views from this cozy cabin in the Canadian Rockies.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1521401830884-6c03c1c87ebb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fGxvZGdlfGVufDB8fDB8fHww&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/16b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/16a.jpg"
      }
    ],
    "price": 1500,
    "location": "Banff",
    "country": "Canada",
    "category": "Farms"
  },
  {
    "title": "Art Deco Apartment in Miami",
    "description": "Step into the glamour of the 1920s in this stylish Art Deco apartment in South Beach.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://plus.unsplash.com/premium_photo-1670963964797-942df1804579?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTZ8fGxvZGdlfGVufDB8fDB8fHww&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/17b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/17a.jpg"
      }
    ],
    "price": 1600,
    "location": "Miami",
    "country": "United States",
    "category": "Cruise"
  },
  {
    "title": "Tropical Villa in Phuket",
    "description": "Escape to a tropical paradise in this luxurious villa with a private infinity pool in Phuket.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1470165301023-58dab8118cc9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTl8fGxvZGdlfGVufDB8fDB8fHww&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/18b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/18a.jpg"
      }
    ],
    "price": 3000,
    "location": "Phuket",
    "country": "Thailand",
    "category": "Arctic"
  },
  {
    "title": "Historic Castle in Scotland",
    "description": "Live like royalty in this historic castle in the Scottish Highlands. Explore the rugged beauty of the area.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1585543805890-6051f7829f98?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTl8fGJlYWNoJTIwdmFjYXRpb258ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/19b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/19a.jpg"
      }
    ],
    "price": 4000,
    "location": "Scottish Highlands",
    "country": "United Kingdom",
    "category": "Cruise"
  },
  {
    "title": "Desert Oasis in Dubai",
    "description": "Experience luxury in the middle of the desert in this opulent oasis in Dubai with a private pool.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1518684079-3c830dcef090?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8ZHViYWl8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/20b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/20a.jpg"
      }
    ],
    "price": 5000,
    "location": "Dubai",
    "country": "United Arab Emirates",
    "category": "Arctic"
  },
  {
    "title": "Rustic Log Cabin in Montana",
    "description": "Unplug and unwind in this cozy log cabin surrounded by the natural beauty of Montana.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1586375300773-8384e3e4916f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTN8fGxvZGdlfGVufDB8fDB8fHww&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/21b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/21a.jpg"
      }
    ],
    "price": 1100,
    "location": "Montana",
    "country": "United States",
    "category": "Iconic Cities"
  },
  {
    "title": "Beachfront Villa in Greece",
    "description": "Enjoy the crystal-clear waters of the Mediterranean in this beautiful beachfront villa on a Greek island.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1602343168117-bb8ffe3e2e9f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8dmlsbGF8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/22b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/22a.jpg"
      }
    ],
    "price": 2500,
    "location": "Mykonos",
    "country": "Greece",
    "category": "Arctic"
  },
  {
    "title": "Eco-Friendly Treehouse Retreat",
    "description": "Stay in an eco-friendly treehouse nestled in the forest. It's the perfect escape for nature lovers.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1488462237308-ecaa28b729d7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OXx8c2t5JTIwdmFjYXRpb258ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/23b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/23a.jpg"
      }
    ],
    "price": 750,
    "location": "Costa Rica",
    "country": "Costa Rica",
    "category": "Rooms"
  },
  {
    "title": "Historic Cottage in Charleston",
    "description": "Experience the charm of historic Charleston in this beautifully restored cottage with a private garden.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1587381420270-3e1a5b9e6904?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fGxvZGdlfGVufDB8fDB8fHww&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/24b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/24a.jpg"
      }
    ],
    "price": 1600,
    "location": "Charleston",
    "country": "United States",
    "category": "Amazing pools"
  },
  {
    "title": "Modern Apartment in Tokyo",
    "description": "Explore the vibrant city of Tokyo from this modern and centrally located apartment.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1480796927426-f609979314bd?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTV8fHRva3lvfGVufDB8fDB8fHww&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/25b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/25a.jpg"
      }
    ],
    "price": 2000,
    "location": "Tokyo",
    "country": "Japan",
    "category": "Rooms"
  },
  {
    "title": "Lakefront Cabin in New Hampshire",
    "description": "Spend your days by the lake in this cozy cabin in the scenic White Mountains of New Hampshire.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1578645510447-e20b4311e3ce?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NDF8fGNhbXBpbmd8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/26b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/26a.jpg"
      }
    ],
    "price": 1200,
    "location": "New Hampshire",
    "country": "United States",
    "category": "Camping"
  },
  {
    "title": "Luxury Villa in the Maldives",
    "description": "Indulge in luxury in this overwater villa in the Maldives with stunning views of the Indian Ocean.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1439066615861-d1af74d74000?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8bGFrZXxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/27b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/27a.jpg"
      }
    ],
    "price": 6000,
    "location": "Maldives",
    "country": "Maldives",
    "category": "Farms"
  },
  {
    "title": "Ski Chalet in Aspen",
    "description": "Hit the slopes in style with this luxurious ski chalet in the world-famous Aspen ski resort.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTh8fGxha2V8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/1b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/1a.jpg"
      }
    ],
    "price": 4000,
    "location": "Aspen",
    "country": "United States",
    "category": "Trending"
  },
  {
    "title": "Secluded Beach House in Costa Rica",
    "description": "Escape to a secluded beach house on the Pacific coast of Costa Rica. Surf, relax, and unwind.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YmVhY2glMjBob3VzZXxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=800&q=60"
      },
      {
        "filename": "listingimage",
        "url": "/assets/2b.jpg"
      },
      {
        "filename": "listingimage",
        "url": "/assets/2a.jpg"
      }
    ],
    "price": 1800,
    "location": "Costa Rica",
    "country": "Costa Rica",
    "category": "Castles"
  },
  {
    "title": "Pink City Haveli near Hawa Mahal",
    "description": "Two rooms in an old haveli a short walk from Hawa Mahal. Breakfast is easy to find in the lanes downstairs, and Amber Fort is a half hour drive.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 4500,
    "weekendPrice": 5400,
    "location": "Jaipur, Rajasthan",
    "country": "India",
    "category": "Castles",
    "maxGuests": 4,
    "bedrooms": 2,
    "amenities": [
      "Wifi",
      "AC",
      "TV",
      "Parking"
    ]
  },
  {
    "title": "Room by the Taj East Gate",
    "description": "A simple double room within walking distance of the Taj Mahal's east gate. Good for an early start before the crowds arrive.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 2200,
    "weekendPrice": 2600,
    "location": "Agra, Uttar Pradesh",
    "country": "India",
    "category": "Rooms",
    "maxGuests": 2,
    "bedrooms": 1,
    "amenities": [
      "Wifi",
      "AC",
      "TV"
    ]
  },
  {
    "title": "Colaba Apartment near the Gateway",
    "description": "A bright one-bedroom flat in Colaba, close to the Gateway of India, cafes and the causeway market.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 5200,
    "weekendPrice": 6000,
    "location": "Colaba, Mumbai, Maharashtra",
    "country": "India",
    "category": "Iconic Cities",
    "maxGuests": 3,
    "bedrooms": 1,
    "amenities": [
      "Wifi",
      "AC",
      "TV",
      "Kitchen"
    ]
  },
  {
    "title": "Fort District Studio",
    "description": "Compact studio near CST station with a small kitchen and a desk. Handy for short work trips.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 2800,
    "weekendPrice": 3200,
    "location": "Fort, Mumbai, Maharashtra",
    "country": "India",
    "category": "Rooms",
    "maxGuests": 2,
    "bedrooms": 0,
    "amenities": [
      "Wifi",
      "AC",
      "Kitchen",
      "Workspace"
    ]
  },
  {
    "title": "Central Delhi Flat near India Gate",
    "description": "Two-bedroom flat with a full kitchen, a few metro stops from India Gate and Connaught Place.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 3400,
    "weekendPrice": 3900,
    "location": "New Delhi, Delhi",
    "country": "India",
    "category": "Iconic Cities",
    "maxGuests": 4,
    "bedrooms": 2,
    "amenities": [
      "Wifi",
      "AC",
      "Kitchen",
      "TV",
      "Workspace"
    ]
  },
  {
    "title": "Maidan Heritage Apartment",
    "description": "High-ceilinged apartment a short ride from Victoria Memorial and Park Street.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 3000,
    "weekendPrice": 3500,
    "location": "Kolkata, West Bengal",
    "country": "India",
    "category": "Iconic Cities",
    "maxGuests": 4,
    "bedrooms": 2,
    "amenities": [
      "Wifi",
      "AC",
      "Kitchen",
      "TV"
    ]
  },
  {
    "title": "Old City Rooms near the Golden Temple",
    "description": "A clean family room with two double beds, a few minutes on foot from the Golden Temple.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 1800,
    "weekendPrice": 2100,
    "location": "Amritsar, Punjab",
    "country": "India",
    "category": "Rooms",
    "maxGuests": 4,
    "bedrooms": 1,
    "amenities": [
      "Wifi",
      "AC",
      "TV"
    ]
  },
  {
    "title": "Whitefield Work Loft",
    "description": "Loft set up for remote work, with fast wifi, a proper desk and a gym in the building.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 3200,
    "weekendPrice": 3500,
    "location": "Whitefield, Bengaluru, Karnataka",
    "country": "India",
    "category": "Trending",
    "maxGuests": 2,
    "bedrooms": 1,
    "amenities": [
      "Wifi",
      "AC",
      "Workspace",
      "Gym",
      "Parking"
    ]
  },
  {
    "title": "Jubilee Hills Designer Home",
    "description": "Quiet two-bedroom home on a residential lane in Jubilee Hills, with covered parking.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 4800,
    "weekendPrice": 5500,
    "location": "Jubilee Hills, Hyderabad, Telangana",
    "country": "India",
    "category": "Trending",
    "maxGuests": 4,
    "bedrooms": 2,
    "amenities": [
      "Wifi",
      "AC",
      "Kitchen",
      "TV",
      "Parking"
    ]
  },
  {
    "title": "Koregaon Park Garden Flat",
    "description": "Ground floor flat opening on to a small garden, close to the cafes of Koregaon Park.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1567767292278-a4f21aa2d36e?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 2600,
    "weekendPrice": 3000,
    "location": "Koregaon Park, Pune, Maharashtra",
    "country": "India",
    "category": "Rooms",
    "maxGuests": 4,
    "bedrooms": 2,
    "amenities": [
      "Wifi",
      "Kitchen",
      "TV",
      "Parking"
    ]
  },
  {
    "title": "Anjuna Pool Villa",
    "description": "Four-bedroom villa with a private pool, ten minutes from Anjuna beach. Suits a group of friends.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 9500,
    "weekendPrice": 12000,
    "location": "Anjuna, Goa",
    "country": "India",
    "category": "Amazing pools",
    "maxGuests": 8,
    "bedrooms": 4,
    "amenities": [
      "Wifi",
      "Pool",
      "AC",
      "Kitchen",
      "Parking",
      "TV"
    ]
  },
  {
    "title": "Lonavala Private Pool House",
    "description": "Weekend house with a private pool and an open living room. Best during and just after the monsoon.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 7800,
    "weekendPrice": 10500,
    "location": "Lonavala, Maharashtra",
    "country": "India",
    "category": "Amazing pools",
    "maxGuests": 8,
    "bedrooms": 3,
    "amenities": [
      "Wifi",
      "Pool",
      "AC",
      "Kitchen",
      "Parking"
    ]
  },
  {
    "title": "Alibaug Sea Breeze Villa",
    "description": "Villa with a plunge pool and a wide deck, an easy ferry and drive from Mumbai.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1575517111478-7f6afd0973db?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 8200,
    "weekendPrice": 10800,
    "location": "Alibaug, Maharashtra",
    "country": "India",
    "category": "Amazing pools",
    "maxGuests": 6,
    "bedrooms": 3,
    "amenities": [
      "Wifi",
      "Pool",
      "AC",
      "Kitchen",
      "Parking"
    ]
  },
  {
    "title": "Kovalam Infinity Pool Retreat",
    "description": "Two rooms beside a pool that looks out to the sea, a short walk from Lighthouse Beach.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1561501900-3701fa6a0864?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 6200,
    "weekendPrice": 7500,
    "location": "Kovalam, Thiruvananthapuram, Kerala",
    "country": "India",
    "category": "Amazing pools",
    "maxGuests": 4,
    "bedrooms": 2,
    "amenities": [
      "Wifi",
      "Pool",
      "AC",
      "TV"
    ]
  },
  {
    "title": "Kumarakom Backwater Houseboat",
    "description": "A two-cabin houseboat that spends the day on the backwaters and moors by the bank at night. Meals are cooked on board.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 7000,
    "weekendPrice": 8500,
    "location": "Kumarakom, Kerala",
    "country": "India",
    "category": "Cruise",
    "maxGuests": 4,
    "bedrooms": 2,
    "amenities": [
      "AC",
      "Kitchen"
    ]
  },
  {
    "title": "Leh Valley Homestay",
    "description": "Family-run homestay on the edge of Leh. Keep your first day free to get used to the altitude.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1572331165267-854da2b10ccc?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 2400,
    "weekendPrice": 2800,
    "location": "Leh, Ladakh",
    "country": "India",
    "category": "Mountains",
    "maxGuests": 4,
    "bedrooms": 2,
    "amenities": [
      "Wifi",
      "Parking"
    ]
  },
  {
    "title": "Pine Forest Cabin in Old Manali",
    "description": "Wooden cabin among the pines above Old Manali, with a kitchen and a fireplace for cold evenings.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 3600,
    "weekendPrice": 4400,
    "location": "Manali, Himachal Pradesh",
    "country": "India",
    "category": "Mountains",
    "maxGuests": 4,
    "bedrooms": 2,
    "amenities": [
      "Wifi",
      "Kitchen",
      "Parking"
    ]
  },
  {
    "title": "Mukteshwar Ridge Cottage",
    "description": "Cottage on a ridge with an open deck facing the valley. Bring warm clothes even in summer.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1576941089067-2de3c901e126?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 3800,
    "weekendPrice": 4500,
    "location": "Mukteshwar, Uttarakhand",
    "country": "India",
    "category": "Mountains",
    "maxGuests": 4,
    "bedrooms": 2,
    "amenities": [
      "Wifi",
      "Kitchen",
      "Parking"
    ]
  },
  {
    "title": "Auli Snow Line Lodge",
    "description": "Warm lodge near the Auli ski slopes. Snow is most likely from late December to February.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 4200,
    "weekendPrice": 5200,
    "location": "Auli, Chamoli, Uttarakhand",
    "country": "India",
    "category": "Arctic",
    "maxGuests": 4,
    "bedrooms": 2,
    "amenities": [
      "Wifi",
      "TV",
      "Parking"
    ]
  },
  {
    "title": "Spiti Stargazing Camp",
    "description": "Tented camp outside Kaza with very dark night skies. Bedding is provided and the nights are cold.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 1900,
    "weekendPrice": 2300,
    "location": "Kaza, Himachal Pradesh",
    "country": "India",
    "category": "Camping",
    "maxGuests": 2,
    "bedrooms": 1,
    "amenities": [
      "Parking"
    ]
  },
  {
    "title": "Rishikesh Riverside Camp",
    "description": "Tents near the Ganga with a bonfire in the evenings. Rafting can be booked locally.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1475483768296-6163e08872a1?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1537905569824-f89f14cceb68?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 1500,
    "weekendPrice": 1900,
    "location": "Rishikesh, Uttarakhand",
    "country": "India",
    "category": "Camping",
    "maxGuests": 3,
    "bedrooms": 1,
    "amenities": [
      "Parking"
    ]
  },
  {
    "title": "Nashik Vineyard Farmhouse",
    "description": "Farmhouse surrounded by fields in wine country, with a large kitchen for cooking fresh produce.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1500076656116-558758c991c1?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 3900,
    "weekendPrice": 4700,
    "location": "Nashik, Maharashtra",
    "country": "India",
    "category": "Farms",
    "maxGuests": 8,
    "bedrooms": 3,
    "amenities": [
      "Wifi",
      "Kitchen",
      "Parking",
      "TV"
    ]
  },
  {
    "title": "Ooty Garden Cottage",
    "description": "Stone cottage with a flower garden, a short drive from the botanical gardens.",
    "images": [
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1588880331179-bc9b93a8cb5e?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80"
      },
      {
        "filename": "listingimage",
        "url": "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1200&q=80"
      }
    ],
    "price": 3100,
    "weekendPrice": 3700,
    "location": "Ooty, Tamil Nadu",
    "country": "India",
    "category": "Mountains",
    "maxGuests": 4,
    "bedrooms": 2,
    "amenities": [
      "Wifi",
      "Kitchen",
      "Parking",
      "TV"
    ]
  }
];

module.exports = { data: sampleListings };
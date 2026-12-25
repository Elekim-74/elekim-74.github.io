/* Bonce word decks. Written fresh for this app, family friendly, Australian English. */
(function (root) {
  var THEMES = [
    {
      id: 'animals', name: 'Animals', emoji: '🦘', colour: '#e8833a',
      words: ['Kangaroo', 'Koala', 'Wombat', 'Platypus', 'Echidna', 'Emu', 'Kookaburra', 'Cockatoo', 'Magpie', 'Possum',
        'Dingo', 'Crocodile', 'Shark', 'Dolphin', 'Whale', 'Octopus', 'Jellyfish', 'Penguin', 'Giraffe', 'Elephant',
        'Lion', 'Tiger', 'Zebra', 'Monkey', 'Gorilla', 'Panda', 'Polar bear', 'Camel', 'Horse', 'Donkey',
        'Sheep', 'Goat', 'Pig', 'Chicken', 'Duck', 'Goldfish', 'Hamster', 'Guinea pig', 'Snail', 'Spider',
        'Butterfly', 'Bee', 'Ant', 'Frog', 'Snake', 'Lizard', 'Turtle', 'Owl', 'Bat', 'Flamingo',
        'Peacock', 'Parrot', 'Seal', 'Crab', 'Squirrel', 'Hedgehog', 'Rhino', 'Hippo', 'Cheetah', 'Sloth']
    },
    {
      id: 'food', name: 'Food & Drink', emoji: '🍕', colour: '#d94f4f',
      words: ['Pizza', 'Sausage sizzle', 'Meat pie', 'Pavlova', 'Lamington', 'Vegemite toast', 'Fairy bread', 'Fish and chips', 'Spaghetti', 'Burger',
        'Hot chips', 'Sushi', 'Taco', 'Pancakes', 'Waffles', 'Porridge', 'Cereal', 'Toast', 'Boiled egg', 'Bacon',
        'Ice cream', 'Chocolate', 'Lollipop', 'Popcorn', 'Fairy floss', 'Doughnut', 'Cupcake', 'Birthday cake', 'Biscuit', 'Jelly',
        'Watermelon', 'Banana', 'Apple', 'Mango', 'Pineapple', 'Strawberry', 'Grapes', 'Lemon', 'Carrot', 'Broccoli',
        'Corn on the cob', 'Potato', 'Pumpkin', 'Cheese', 'Milkshake', 'Orange juice', 'Hot chocolate', 'Lemonade', 'Smoothie', 'Sandwich',
        'Soup', 'Noodles', 'Fried rice', 'Dumplings', 'Salad', 'Yoghurt', 'Honey', 'Peanut butter', 'Muffin', 'Custard']
    },
    {
      id: 'house', name: 'Around the House', emoji: '🏠', colour: '#4f8fd9',
      words: ['Toothbrush', 'Pillow', 'Blanket', 'Couch', 'Television', 'Remote control', 'Fridge', 'Microwave', 'Toaster', 'Kettle',
        'Washing machine', 'Vacuum cleaner', 'Broom', 'Mop', 'Bucket', 'Bath', 'Shower', 'Toilet paper', 'Mirror', 'Hairbrush',
        'Alarm clock', 'Lamp', 'Light switch', 'Door bell', 'Letterbox', 'Clothes peg', 'Washing line', 'Ironing board', 'Bin', 'Dishwasher',
        'Frying pan', 'Saucepan', 'Fork', 'Spoon', 'Chopsticks', 'Plate', 'Cup', 'Tea towel', 'Oven', 'Bookshelf',
        'Wardrobe', 'Bunk bed', 'Curtains', 'Rug', 'Ceiling fan', 'Air conditioner', 'Smoke alarm', 'Keys', 'Phone charger', 'Laptop',
        'Scissors', 'Sticky tape', 'Glue stick', 'Umbrella', 'Garden hose', 'Lawn mower', 'Wheelbarrow', 'Barbecue', 'Trampoline', 'Swing']
    },
    {
      id: 'jobs', name: 'Jobs', emoji: '👩‍🚒', colour: '#9b59b6',
      words: ['Firefighter', 'Police officer', 'Paramedic', 'Doctor', 'Nurse', 'Dentist', 'Vet', 'Teacher', 'Librarian', 'Chef',
        'Baker', 'Butcher', 'Farmer', 'Builder', 'Plumber', 'Electrician', 'Carpenter', 'Painter', 'Hairdresser', 'Pilot',
        'Flight attendant', 'Bus driver', 'Truck driver', 'Postie', 'Lifeguard', 'Astronaut', 'Scientist', 'Artist', 'Singer', 'Dancer',
        'Actor', 'Magician', 'Clown', 'Photographer', 'Journalist', 'Lawyer', 'Judge', 'Mechanic', 'Gardener', 'Zookeeper',
        'Park ranger', 'Soldier', 'Sailor', 'Fisherman', 'Shop assistant', 'Waiter', 'Barista', 'Cleaner', 'Coach', 'Referee',
        'Umpire', 'Engineer', 'Architect', 'Computer programmer', 'Tour guide', 'Rubbish collector', 'Lollipop person', 'Optometrist', 'Pharmacist', 'Pirate']
    },
    {
      id: 'sport', name: 'Sport & Games', emoji: '🏏', colour: '#27ae60',
      words: ['Cricket', 'Rugby league', 'Aussie rules', 'Soccer', 'Netball', 'Basketball', 'Tennis', 'Swimming', 'Surfing', 'Skateboarding',
        'Golf', 'Mini golf', 'Ten-pin bowling', 'Lawn bowls', 'Boxing', 'Karate', 'Gymnastics', 'Ballet', 'Ice skating', 'Skiing',
        'Snowboarding', 'Cycling', 'Running race', 'Marathon', 'High jump', 'Long jump', 'Hurdles', 'Relay race', 'Archery', 'Fishing',
        'Rowing', 'Kayaking', 'Horse riding', 'Hockey', 'Volleyball', 'Table tennis', 'Badminton', 'Baseball', 'Darts', 'Chess',
        'Hide and seek', 'Tag', 'Hopscotch', 'Skipping rope', 'Hula hoop', 'Tug of war', 'Sack race', 'Egg and spoon race', 'Musical chairs', 'Pass the parcel',
        'Card games', 'Jigsaw puzzle', 'Board game', 'Video games', 'Dodgeball', 'Oztag', 'Touch footy', 'Rock climbing', 'Trampolining', 'Yoga']
    },
    {
      id: 'aussie', name: 'True Blue Aussie', emoji: '🇦🇺', colour: '#f2b630',
      words: ['Thongs', 'Esky', 'Ute', 'Barbie', 'Snag', 'Footy', 'Arvo', 'Brekkie', 'Servo', 'Bottle-o',
        'Ugg boots', 'Akubra hat', 'Boomerang', 'Didgeridoo', 'Outback', 'Bush', 'Billabong', 'Beach towel', 'Sunscreen', 'Zinc cream',
        'Bucket hat', 'Flies', 'Drop bear', 'Sydney Harbour Bridge', 'Opera House', 'Uluru', 'Great Barrier Reef', 'Bondi Beach', 'Surf lifesaver', 'Flags on the beach',
        'Backyard cricket', 'Hills hoist', 'Meat tray raffle', 'Sausage roll', 'Tim Tam', 'Anzac biscuit', 'Damper', 'Billy tea', 'Road train', 'Caravan',
        'Camping', 'Bushfire', 'Fire truck', 'Rural Fire Service', 'Tradie', 'Hi-vis vest', 'Cricket bat', 'Swimming pool', 'Slip and slide', 'Sprinkler',
        'Blue-tongue lizard', 'Redback spider', 'Huntsman spider', 'Bin chicken', 'Galah', 'Gum tree', 'Wattle', 'Kangaroo crossing sign', 'Big Banana', 'Fish market']
    },
    {
      id: 'actions', name: 'Act It Out', emoji: '🤸', colour: '#e84393',
      words: ['Brushing teeth', 'Sneezing', 'Yawning', 'Snoring', 'Dancing', 'Swimming', 'Climbing a ladder', 'Riding a bike', 'Driving a car', 'Flying a kite',
        'Juggling', 'Skipping', 'Hopping', 'Crawling', 'Tiptoeing', 'Clapping', 'Waving', 'Winking', 'Laughing', 'Crying',
        'Whispering', 'Shouting', 'Singing', 'Whistling', 'Cooking', 'Washing up', 'Vacuuming', 'Sweeping', 'Making the bed', 'Putting on shoes',
        'Tying shoelaces', 'Combing hair', 'Taking a selfie', 'Reading a book', 'Typing', 'Texting', 'Painting a wall', 'Hammering a nail', 'Digging a hole', 'Watering plants',
        'Walking the dog', 'Feeding the cat', 'Milking a cow', 'Rowing a boat', 'Surfing a wave', 'Bowling', 'Batting', 'Kicking a goal', 'Shooting a hoop', 'Lifting weights',
        'Doing push-ups', 'Stretching', 'Blowing bubbles', 'Blowing out candles', 'Opening a present', 'Wrapping a present', 'Eating spaghetti', 'Licking an ice cream', 'Slipping on a banana', 'Falling asleep']
    },
    {
      id: 'nature', name: 'Nature & Weather', emoji: '⛈️', colour: '#16a085',
      words: ['Rain', 'Thunder', 'Lightning', 'Rainbow', 'Cloud', 'Snow', 'Hail', 'Fog', 'Wind', 'Tornado',
        'Cyclone', 'Flood', 'Drought', 'Heatwave', 'Sunrise', 'Sunset', 'Moon', 'Stars', 'Shooting star', 'Sun',
        'Volcano', 'Earthquake', 'Mountain', 'Waterfall', 'River', 'Lake', 'Ocean', 'Wave', 'Island', 'Desert',
        'Rainforest', 'Cave', 'Beach', 'Sand dune', 'Rock pool', 'Coral', 'Seaweed', 'Tree', 'Leaf', 'Flower',
        'Sunflower', 'Rose', 'Cactus', 'Mushroom', 'Pine cone', 'Puddle', 'Mud', 'Ice', 'Icicle', 'Iceberg',
        'Glacier', 'Planet', 'Earth', 'Comet', 'Eclipse', 'Seasons', 'Autumn leaves', 'Spring', 'Puffy clouds', 'Breeze']
    },
    {
      id: 'transport', name: 'Things That Go', emoji: '🚂', colour: '#2c3e8f',
      words: ['Car', 'Bus', 'Train', 'Tram', 'Ferry', 'Plane', 'Helicopter', 'Hot air balloon', 'Rocket', 'Submarine',
        'Sailboat', 'Speedboat', 'Canoe', 'Cruise ship', 'Bicycle', 'Tricycle', 'Scooter', 'Motorbike', 'Skateboard', 'Roller skates',
        'Tractor', 'Bulldozer', 'Digger', 'Crane', 'Forklift', 'Fire engine', 'Ambulance', 'Police car', 'Taxi', 'Garbage truck',
        'Tow truck', 'Ice cream van', 'Camper van', 'Monster truck', 'Race car', 'Go-kart', 'Golf buggy', 'Wheelchair', 'Pram', 'Shopping trolley',
        'Escalator', 'Lift', 'Monorail', 'Steam train', 'Spaceship', 'Glider', 'Jet ski', 'Surfboard', 'Horse and cart', 'Sled',
        'Rollercoaster', 'Ferris wheel', 'Dodgem cars', 'Tandem bike', 'Unicycle', 'Pogo stick', 'Parachute', 'Drone', 'Space shuttle', 'Paddle board']
    },
    {
      id: 'fantasy', name: 'Magic & Make-Believe', emoji: '🐉', colour: '#6c3483',
      words: ['Dragon', 'Wizard', 'Witch', 'Unicorn', 'Mermaid', 'Fairy', 'Giant', 'Troll', 'Goblin', 'Elf',
        'Ghost', 'Vampire', 'Werewolf', 'Mummy', 'Zombie', 'Robot', 'Alien', 'Superhero', 'Villain', 'Knight',
        'Princess', 'King', 'Queen', 'Castle', 'Dungeon', 'Treasure chest', 'Pirate ship', 'Magic wand', 'Flying broomstick', 'Spell book',
        'Crystal ball', 'Potion', 'Cauldron', 'Invisibility cloak', 'Magic carpet', 'Genie', 'Phoenix', 'Griffin', 'Centaur', 'Sea monster',
        'Haunted house', 'Time machine', 'Treasure map', 'Secret door', 'Talking cat', 'Dinosaur', 'Caveman', 'Ninja', 'Cowboy', 'Astronaut',
        'Jester', 'Dragon egg', 'Golden crown', 'Sword in a stone', 'Wishing well', 'Gingerbread house', 'Snowman', 'Tooth fairy', 'Easter bunny', 'Sandcastle']
    },
    {
      id: 'music', name: 'Music & Fun', emoji: '🎸', colour: '#c0392b',
      words: ['Guitar', 'Drums', 'Piano', 'Violin', 'Trumpet', 'Saxophone', 'Flute', 'Recorder', 'Harmonica', 'Tambourine',
        'Triangle', 'Xylophone', 'Bagpipes', 'Ukulele', 'Microphone', 'Headphones', 'Speaker', 'Concert', 'Choir', 'Orchestra',
        'Conductor', 'Rock band', 'Air guitar', 'DJ', 'Karaoke', 'Disco ball', 'Music festival', 'Radio', 'Record player', 'Rap',
        'Lullaby', 'National anthem', 'Clapping along', 'Encore', 'Stage', 'Spotlight', 'Talent show', 'Circus', 'Fireworks', 'Birthday party',
        'Balloon', 'Party hat', 'Piñata', 'Face painting', 'Bouncy castle', 'Magic show', 'Puppet show', 'Movie night', 'Popcorn machine', 'Sleepover',
        'Pillow fight', 'Treasure hunt', 'Dress-ups', 'Water balloon', 'Snowball fight', 'Cubby house', 'Picnic', 'Zoo trip', 'Theme park', 'Aquarium']
    },
    {
      id: 'christmas', name: 'Christmas & Holidays', emoji: '🎄', colour: '#1e8449',
      words: ['Santa', 'Reindeer', 'Elf', 'Christmas tree', 'Tinsel', 'Bauble', 'Star on top', 'Stocking', 'Candy cane', 'Gingerbread man',
        'Christmas lights', 'Wreath', 'Mistletoe', 'Sleigh', 'Chimney', 'Presents', 'Wrapping paper', 'Bon bon', 'Paper crown', 'Christmas lunch',
        'Roast turkey', 'Glazed ham', 'Prawns', 'Christmas pudding', 'Trifle', 'Mince pie', 'Carols by candlelight', 'Nativity', 'Angel', 'Snowflake',
        'North Pole', 'Naughty list', 'Nice list', 'Christmas card', 'Advent calendar', 'Boxing Day', 'Boxing Day sales', 'New Year’s Eve', 'Fireworks', 'Countdown',
        'Summer holidays', 'Road trip', 'Beach cricket', 'Water fight', 'Backyard pool', 'Christmas jumper', 'Secret Santa', 'Leftovers', 'Afternoon nap', 'Sparklers',
        'Milk and cookies', 'Carrot for the reindeer', 'Jingle bells', 'Snow globe', 'Rudolph’s red nose', 'Toy workshop', 'Thank-you note', 'Family photo', 'Cracker joke', 'Holiday camping']
    }
  ];

  var api = { THEMES: THEMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BonceWords = api;
})(this);

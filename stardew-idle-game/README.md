# 🌱 Sprout Valley - Idle Farming RPG

A cozy idle farming game inspired by Stardew Valley, combining RPG mechanics with virtual pet interactions!

## 🎮 Features

### RPG Elements
- **Character Leveling**: Gain XP from farming activities and level up
- **Skills**: Improve your Farming and Speed skills
- **Energy System**: Manage your energy as you work on the farm
- **Progression**: Unlock new abilities and automation features

### Virtual Pet System
- **Happiness**: Keep your character happy by taking care of their needs
- **Hunger**: Feed your character with harvested crops
- **Mood System**: Watch your character's mood change based on wellbeing
- **Interactions**: Pet, feed, and let your character rest

### Farming Mechanics
- **Till Soil**: Prepare the ground for planting
- **Plant Seeds**: Grow wheat, carrots, and tomatoes
- **Water Crops**: Keep your plants hydrated for growth
- **Harvest**: Collect mature crops for gold
- **Crop Growth**: Watch crops grow through 5 stages

### Idle Features
- **Auto-Water**: Unlocks at Level 5 - automatically waters all planted crops
- **Auto-Harvest**: Unlocks at Level 8 - automatically harvests mature crops
- **Passive Gold**: Earn gold while crops grow
- **Time System**: Day/night cycle with seasonal changes

## 🎯 How to Play

### Controls
- **WASD** or **Arrow Keys**: Move your character
- **SPACE**: Perform action (based on selected tool)
- **1-4**: Quick select tools (Hoe, Water, Seeds, Harvest)

### Getting Started
1. Use the **Hoe** to till grass into farmland
2. Select **Seeds** and plant on tilled soil
3. Use the **Watering Can** to water your crops
4. Wait for crops to grow (they need water!)
5. Use **Harvest** when crops are fully grown
6. Sell crops for gold and buy upgrades

### Character Care
- **Feed**: Use harvested wheat to reduce hunger
- **Rest**: Restore energy to maximum
- **Pet**: Increase happiness instantly
- Monitor mood and stats to keep your character happy!

## 🛠️ Tools

1. **⛏️ Hoe**: Till grass into farmable soil (2 energy)
2. **💧 Watering Can**: Water crops to help them grow (1 energy)
3. **🌱 Seeds**: Plant crops on tilled soil (2 energy)
4. **🎃 Harvest**: Collect mature crops

## 📈 Progression

- **Level 1**: Basic farming
- **Level 5**: Unlock Auto-Water
- **Level 8**: Unlock Auto-Harvest
- Higher levels increase XP requirements but provide stat boosts!

## 💰 Shop

- **Buy Seeds**: 10g for 10 seeds
- **Upgrade Farming**: 50g to increase farming skill
- **Upgrade Speed**: 50g to move faster

## 🎨 Adding Assets

This game currently uses placeholder graphics. To use the Sprout Lands asset pack:

1. Download assets from: https://cupnooble.itch.io/sprout-lands-asset-pack
2. Extract the assets to `stardew-idle-game/assets/` folder
3. Update the sprite paths in `js/game.js`:
   - Character sprites
   - Tile sprites
   - Crop sprites
   - UI elements

### Recommended Asset Structure
```
assets/
  ├── characters/
  │   └── farmer.png
  ├── tiles/
  │   ├── grass.png
  │   ├── tilled.png
  │   └── watered.png
  ├── crops/
  │   ├── wheat/
  │   ├── carrot/
  │   └── tomato/
  └── ui/
      └── icons.png
```

## 🌟 Game Stats

- **Crops**: Wheat (15g), Carrot (25g), Tomato (35g)
- **Growth Time**: 15-25 seconds per crop
- **Energy Costs**: Hoe (2), Water (1), Plant (2)
- **Day Cycle**: 24 hours = ~24 minutes real time

## 🎯 Tips

1. Keep crops watered - they only grow when watered!
2. Watch your energy - walking and farming uses energy
3. Feed your character to keep happiness up
4. Save gold to unlock upgrades and automation
5. Use automation features to create passive income
6. Plant in batches for efficient harvesting

## 🔮 Future Enhancements

- Multiple crop types and seasons
- Farm buildings and animals
- Fishing and foraging
- NPCs and relationships
- Quests and achievements
- Save/load system
- More automation options

## 📝 Technical Details

- **Framework**: Pure HTML5, CSS, JavaScript
- **Canvas**: Used for rendering the farm and character
- **Grid System**: 25x19 tile grid at 32px per tile
- **Performance**: RequestAnimationFrame for smooth 60fps

Enjoy farming! 🌾

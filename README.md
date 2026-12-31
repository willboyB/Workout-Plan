# Workout

A personal strength training and food tracking app that runs in the browser, with three switchable looks inspired by video games. You enter your stats and best lifts, and it works out your training plan, starting weights and calories, then adjusts them from what you log.

It is a handful of static files. There is no server, account, framework or build step to run it, and everything you log is stored on your own device.

## What it does

**Training**
- Plans one to six training days a week, with its own time limit for each day and one or two ab exercises in each workout.
- Offers three workout styles: mixed, muscle focused, and push and pull. It can pick one from your number of days.
- Offers 5/3/1 as an option for squat, bench, deadlift and overhead press.
- Lets you change a single week, or just today, without touching your usual schedule.
- Suggests a weight for every exercise and raises it once you hit your reps.
- Adds warm-up sets you can tick off to the heavy lifts, and an optional cool-down.
- Logs sets, weight and reps, with a rest timer and a plate calculator.
- Swaps exercises to suit your equipment and any joints you want to go easy on.
- Has four phases: get stronger (12 weeks), build muscle (6 weeks), cut fat (keeps the heavy lifts, adds cardio after lifting) and maintain.
- Spots a stalled lift and suggests one fix at a time.

**Food**
- Sets daily calories, protein, carbs and fat.
- Searches about 12,900 USDA foods offline, and branded foods or barcodes online.
- Has a meal builder with ingredients, servings and portions.
- Builds a day of meals from the ingredients you have, or from common foods, to fit your targets and diet.

**Progress**
- Charts estimated one-rep max and smoothed bodyweight.
- Shows eating habits by day, week or month: calories and each macro against your target, plus calories by meal.
- Offers a weekly check-in that adjusts calories from your real weight change.

**Themes**
- Switches between three looks in Settings: Pokémon GBA (a green handheld), Breath of the Wild and God of War. Your log and plan are the same in all three.
- Draws the lift chart as a mountain climb or a tree of strength, and shows sets as hearts or boss health, depending on the theme.

## Run your own copy

1. Create a GitHub repository and upload every file listed under [Files](#files) to its top level.
2. In the repository, open **Settings > Pages**, choose **Deploy from a branch**, then pick `main` and `/ (root)`.
3. After a minute or two, open the address GitHub shows, usually `https://<username>.github.io/<repository>/`.
4. On an iPhone or iPad, open it in Safari and choose **Share > Add to Home Screen**.
5. In the app, open **Settings** and enter your stats and lifts.

Any static host with HTTPS works too. The camera and offline mode need HTTPS or `localhost`. To try it on a computer, run this in the folder and open `http://localhost:8000`:

```
python3 -m http.server
```

### Optional setup

- **Brand search key.** Brand search uses USDA's shared demo key, which runs out quickly. Get a [free key](https://fdc.nal.usda.gov/api-key-signup) and paste it into the app's Settings.
- **Backup.** The app can save your log to a second, **private** GitHub repository. Settings walks you through making a fine-grained token limited to that one repository, with Contents set to read and write. The app refuses to back up to a public repository. You can also export and restore a file by hand.

**Never commit a key, token or backup file to a public repository.** Enter keys and tokens only in the app, which keeps them in that browser's storage and leaves them out of backups. Every GitHub Pages site under one username shares that storage, so only publish code you trust there.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app: styles, fonts, rules and screens, in readable JavaScript |
| `foods.json` | The offline USDA food list, with values per 100 g |
| `barcode.js` | ZXing, the library that reads barcodes |
| `sw.js` | Service worker that makes the app work offline |
| `manifest.json`, `icon.png` | Home screen name, colors and icon |
| `README.md` | This page |

## How it works

`index.html` holds three parts. The part marked `ENGINE` is pure logic with no screen code: exercises, plans, progression, calories, food search and meal plans. A second part, `THEMES`, draws the pictures for the two illustrated looks. The rest draws the screens and handles storage. To change the exercises or the weekly plan, edit the `X` and `DAYS` lists at the top of the engine.

### Workout styles

| Style | How it divides the week | Picked automatically for |
|---|---|---|
| Mixed | One big lift a day plus work for the rest of the body | 1 to 3 days |
| Push and pull | Push is chest, shoulders, triceps and quads. Pull is back, biceps and hamstrings | 4 days |
| Muscle focused | Legs, chest and back days, plus shoulders and arms from 4 days | 5 or 6 days |

Workouts rotate in order, so a missed day is picked up next time instead of skipped. The cutoffs are a judgment call. Research finds total weekly sets matter more than how they are divided.

### Training rules

- **Heavy lifts** are mostly 3 to 4 sets in a 3 to 8 rep range. Accessories are mostly 8 to 15 reps.
- **Estimated max** is `weight x (1 + reps / 30)`, with reps capped at 12.
- **First weights** come from your best sets. Accessories start from a set share of a related lift, reduced by 10%.
- **Going up:** hit the top of the rep range on every set and the weight rises by one small step next time.
- **Going down:** miss the bottom of the range twice in a row at the same weight and it drops 10%.
- **Warm-ups:** the first heavy lift gets up to four lighter sets at about 0 to 85% of the working weight. A second heavy lift gets up to two, and a barbell accessory for muscles not yet used that day gets one. Other exercises get none, because the first reps of a high-rep set do that job. Warm-ups never count toward progress.
- **Cool-down:** five minutes of easy walking, marked optional because the evidence for it is weak. On cardio days, the last few minutes of cardio do the job.
- **Week 7** of the strength phase is a lighter week, with about 10% less weight and fewer sets.
- **Time limit:** if a day runs long, the app trims sets, cardio and accessories until it fits. With 75 minutes it adds accessory sets instead.

### 5/3/1 option

It is off by default. When it is on, the four big lifts use Jim Wendler's percentages and every other exercise keeps the rules above.

| Week | Set 1 | Set 2 | Set 3 |
|---|---|---|---|
| 1 | 65% x 5 | 75% x 5 | 85% x 5 or more |
| 2 | 70% x 3 | 80% x 3 | 90% x 3 or more |
| 3 | 75% x 5 | 85% x 3 | 95% x 1 or more |

- Percentages are of a training max, which starts at 90% of the estimated max.
- Each lift moves to its next week every time it is trained, so a missed day only delays it.
- After week 3, the training max rises 5 lb for presses and 10 lb for squat and deadlift (2.5 and 5 kg). It holds steady in the fat loss phase.
- If the last set misses its minimum reps, the training max drops to 90% of what that set suggests and the cycle restarts.
- The lighter week uses easy sets of 5 at 40, 50 and 60%, and the cycle waits.
- A second, lighter bench day keeps its normal sets.

### Stall helper

It runs in the strength phase. A big lift counts as stalled when its best estimated max in the last four weeks is no more than 0.5% above its best before that, with at least three recent sessions. The app then suggests the first fix that fits:

1. **Eat 150 more calories a day** if bodyweight is flat or dropping. It won't repeat this one for 12 weeks.
2. **Take a lighter week** if two or more big lifts fell short on reps in the last two weeks.
3. **Add a set** of the stalled lift.
4. **Move that lift to 5/3/1** if the extra set didn't help.
5. **Start a muscle block** if it is already on 5/3/1.

After a fix it waits four weeks before speaking up again. Nothing changes until you accept. These rules are practical judgment, not a tested protocol.

### Muscle block

Six weeks of 6 to 10 reps on close cousins of the big lifts, such as front squats and incline bench press, with up to four sets of each smaller exercise. Going back to a heavy lift after more than four weeks away starts it about 10% lighter. [A 2022 review](https://pubmed.ncbi.nlm.nih.gov/35438660/) supports planned exercise changes and warns against frequent or random ones. The block's length is a judgment call.

### Calorie rules

- **Resting burn** uses the Mifflin-St Jeor formula, multiplied by 1.35, 1.5 or 1.7 for daily activity.
- **Strength and muscle phases:** 200 calories above maintenance and 1.8 g of protein per kg of bodyweight.
- **Fat loss phase:** 300 to 500 below maintenance and 2.2 g of protein per kg, with a minimum calorie floor. No cut is set for anyone under 18 or already light for their height.
- **Fat** is 28% of calories, and carbs fill the rest.
- **Weekly check-in** needs 5 weigh-ins across about two weeks. It compares your weight change with your food log, moves halfway toward the new estimate, and never changes maintenance by more than 200 calories at once.

### Meals from your ingredients

- Typed ingredients such as `500 g chicken, 6 eggs, rice` are split up and matched to the food list. Any match can be changed.
- Each food gets a role (protein, carb, vegetable, fat or seasoning) from its nutrition per 100 g.
- The planner tries 400 random days, sizes each protein and carb to the calorie and protein targets, and keeps the closest. It never uses more than the amount entered.
- Foods that break your diet settings are left out by matching words in their names. **This is not an allergy check, so always read labels.**
- If the ingredients can't reach the targets, the app says what is missing. It can also fill gaps with common foods and list what to buy.

### Eating habits

- **By day** shows 14 days, **by week** 12 weeks starting on Mondays, and **by month** 12 months. Arrows go back further.
- A dashed line marks the goal on every chart. Calories above it turn orange, and a dashed outline shows how far a macro fell short.
- Weeks and months show the average per logged day, so a missed day isn't counted as zero.
- Today shows as a faded bar in the day view and is left out of every average until it's over.
- Each past day is compared with the target that applied then, not the current one.

### Data

- Each entry is a small record in IndexedDB, `{ u: time changed, v: value }`, or `{ u, d: 1 }` once deleted.
- Restoring or syncing merges record by record and keeps the newest one, so a phone and tablet can share a backup.
- Weights are stored in pounds and converted for display.
- The app contacts three outside services: USDA for brand searches and barcodes, Open Food Facts for barcodes, and GitHub if you turn on backup. Your host serves everything else.

## Recreate it from scratch

1. Write the training and calorie rules above as plain functions and test them without any screens.
2. Download the Foundation, FNDDS and SR Legacy JSON files from [FoodData Central](https://fdc.nal.usda.gov/download-datasets). Reduce each food to its ID, name, calories, protein, carbs, fat, fiber and common portions, and save them as one JSON file.
3. Build five screens on top: Today, Workout, Food, Progress and Settings.
4. Store entries as timestamped records, so backup and merging stay simple.
5. Add the service worker and manifest last, once the app works online.

## Credits

- Food data: [USDA FoodData Central](https://fdc.nal.usda.gov/) (public domain) and [Open Food Facts](https://world.openfoodfacts.org/) (Open Database License)
- Warm-up and cool-down advice: [Iversen et al., 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8449772), [Van Hooren and Peake, 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5999142/) and the [American Heart Association](https://www.heart.org/healthy-living/fitness/fitness-basics/warm-up-cool-down)
- Barcode reading: [ZXing for JS](https://github.com/zxing-js/library)
- Fonts: [Jersey 10](https://github.com/scfried/soft-type-jersey) and [DotGothic16](https://github.com/fontworks-fonts/DotGothic16) (SIL Open Font License 1.1)
- Theme fonts: [Marcellus](https://fonts.google.com/specimen/Marcellus), [Zen Kaku Gothic New](https://github.com/googlefonts/zen-kakugothic), [Cinzel](https://github.com/NDISCOVER/Cinzel) and [Barlow](https://github.com/jpt/barlow) (SIL Open Font License 1.1)
- The kettlebell characters, scenes and icons are original art. This is an unofficial fan project, not affiliated with or endorsed by Nintendo, The Pokémon Company or Sony. Pokémon, Breath of the Wild and God of War are their owners' trademarks.

Built with Claude. This app gives general guidance, not medical advice.

-- The starting menu and opening hours. Run it after the files in migrations.
-- Safe to run again: anything already in the database is left as it is.

insert into public.categories (slug, name, image_path, image_position, sort_order) values
  ('coffee', 'Coffee', '/images/iced-milk-coffee.jpg', null, 1),
  ('tea', 'Tea', '/images/matcha-latte.jpg', null, 2),
  ('other-drinks', 'Other drinks', '/images/passion-fruit-soda.jpg', null, 3),
  ('buns-and-pastries', 'Buns and pastries', '/images/cozy-bun.jpg', '66% 70%', 4)
on conflict (slug) do nothing;

insert into public.menu_items (
  category_id, slug, name, description, price_cents, ingredients, allergens,
  temperatures, sweetness, caffeine, assistant_notes, image_path, featured_rank, sort_order, is_published
)
select
  categories.id, item.slug, item.name, item.description, item.price_cents, item.ingredients::text[], item.allergens::text[],
  item.temperatures::text[], item.sweetness, item.caffeine, item.assistant_notes, item.image_path, item.featured_rank::integer, item.sort_order, true
from (values
  ('coffee', 'espresso', 'Espresso', 'A short, strong shot with a smooth finish.', 150,
   '{"coffee"}', '{}',
   '{"hot"}', 'not sweet', 'high', '', '/images/espresso.jpg', null, 1),
  ('coffee', 'americano', 'Americano', 'Espresso with water, clean and simple.', 175,
   '{"coffee","water"}', '{}',
   '{"hot","cold"}', 'not sweet', 'high', '', '/images/americano.jpg', null, 2),
  ('coffee', 'cappuccino', 'Cappuccino', 'Espresso with steamed milk and thick foam.', 250,
   '{"coffee","milk"}', '{"milk"}',
   '{"hot"}', 'not sweet', 'medium', '', '/images/cappuccino.jpg', null, 3),
  ('coffee', 'cafe-latte', 'Café Latte', 'Espresso with plenty of silky milk.', 250,
   '{"coffee","milk"}', '{"milk"}',
   '{"hot","cold"}', 'not sweet', 'medium', '', '/images/cafe-latte.jpg', null, 4),
  ('coffee', 'iced-milk-coffee', 'Iced Milk Coffee', 'Strong coffee over ice with sweet condensed milk.', 225,
   '{"coffee","condensed milk","ice"}', '{"milk"}',
   '{"cold"}', 'very sweet', 'high', '', '/images/iced-milk-coffee.jpg', 2, 5),
  ('coffee', 'caramel-latte', 'Caramel Latte', 'A creamy latte with buttery caramel.', 295,
   '{"coffee","milk","caramel sauce (sugar, cream, butter)"}', '{"milk"}',
   '{"hot","cold"}', 'sweet', 'medium', '', '/images/caramel-latte.jpg', null, 6),
  ('coffee', 'mocha', 'Mocha', 'Espresso, milk and dark chocolate.', 295,
   '{"coffee","milk","cocoa","sugar"}', '{"milk"}',
   '{"hot","cold"}', 'sweet', 'medium', '', '/images/mocha.jpg', null, 7),
  ('tea', 'jasmine-green-tea', 'Jasmine Green Tea', 'Light and floral.', 175,
   '{"green tea","jasmine flowers","water"}', '{}',
   '{"hot","cold"}', 'not sweet', 'low', '', '/images/jasmine-green-tea.jpg', null, 1),
  ('tea', 'black-tea', 'Black Tea', 'A full, classic cup.', 175,
   '{"black tea","water"}', '{}',
   '{"hot","cold"}', 'not sweet', 'medium', '', '/images/black-tea.jpg', null, 2),
  ('tea', 'iced-lemon-tea', 'Iced Lemon Tea', 'Black tea with fresh lemon over ice.', 200,
   '{"black tea","lemon","sugar","ice"}', '{}',
   '{"cold"}', 'lightly sweet', 'medium', '', '/images/iced-lemon-tea.jpg', null, 3),
  ('tea', 'iced-milk-tea', 'Iced Milk Tea', 'Creamy black tea with a gentle sweetness.', 250,
   '{"black tea","milk","sugar","ice"}', '{"milk"}',
   '{"cold"}', 'sweet', 'medium', '', '/images/iced-milk-tea.jpg', null, 4),
  ('tea', 'matcha-latte', 'Matcha Latte', 'Stone-ground green tea whisked into milk.', 300,
   '{"matcha","milk","sugar"}', '{"milk"}',
   '{"hot","cold"}', 'lightly sweet', 'medium', '', '/images/matcha-latte.jpg', 4, 5),
  ('other-drinks', 'hot-chocolate', 'Hot Chocolate', 'Rich cocoa and steamed milk.', 275,
   '{"milk","cocoa","sugar"}', '{"milk"}',
   '{"hot"}', 'sweet', 'very low', '', '/images/hot-chocolate.jpg', null, 1),
  ('other-drinks', 'passion-fruit-soda', 'Passion Fruit Soda', 'Tangy fruit, bubbles and ice.', 250,
   '{"passion fruit","sugar","soda water","ice"}', '{}',
   '{"cold"}', 'lightly sweet', 'none', '', '/images/passion-fruit-soda.jpg', 6, 2),
  ('other-drinks', 'fresh-orange-juice', 'Fresh Orange Juice', 'Squeezed to order, with no added sugar.', 275,
   '{"orange"}', '{}',
   '{"cold"}', 'sweet', 'none', 'naturally sweet', '/images/fresh-orange-juice.jpg', null, 3),
  ('other-drinks', 'mango-smoothie', 'Mango Smoothie', 'Ripe mango blended with yogurt.', 300,
   '{"mango","yogurt","honey","ice"}', '{"milk"}',
   '{"cold"}', 'sweet', 'none', '', '/images/mango-smoothie.jpg', null, 4),
  ('other-drinks', 'coconut-shake', 'Coconut Shake', 'Cool, creamy and dairy-free.', 275,
   '{"coconut milk","coconut flesh","sugar","ice"}', '{"coconut"}',
   '{"cold"}', 'sweet', 'none', '', '/images/coconut-shake.jpg', null, 5),
  ('buns-and-pastries', 'cozy-bun', 'The Cozy Bun', 'Our signature: a soft milk bun filled with vanilla custard.', 175,
   '{"wheat flour","milk","egg","butter","sugar","vanilla","yeast"}', '{"wheat","milk","egg"}',
   '{}', 'sweet', null, 'soft; signature item', '/images/cozy-bun.jpg', 1, 1),
  ('buns-and-pastries', 'cinnamon-bun', 'Cinnamon Bun', 'A sticky swirl of cinnamon and brown sugar.', 225,
   '{"wheat flour","milk","egg","butter","brown sugar","cinnamon","yeast"}', '{"wheat","milk","egg"}',
   '{}', 'very sweet', null, 'pairs with black coffee', '/images/cinnamon-bun.jpg', 3, 2),
  ('buns-and-pastries', 'red-bean-bun', 'Red Bean Bun', 'A soft bun with smooth red bean filling.', 150,
   '{"wheat flour","milk","egg","butter","red beans","sugar","yeast"}', '{"wheat","milk","egg"}',
   '{}', 'lightly sweet', null, 'pairs with green tea', '/images/red-bean-bun.jpg', null, 3),
  ('buns-and-pastries', 'cheese-and-chive-bun', 'Cheese and Chive Bun', 'A savoury bun with melted cheese.', 200,
   '{"wheat flour","milk","egg","butter","cheese","chives","yeast","salt"}', '{"wheat","milk","egg"}',
   '{}', 'savoury', null, 'good light meal', '/images/cheese-and-chive-bun.jpg', null, 4),
  ('buns-and-pastries', 'butter-croissant', 'Butter Croissant', 'Crisp outside, soft and layered inside.', 200,
   '{"wheat flour","butter","milk","sugar","yeast","salt"}', '{"wheat","milk"}',
   '{}', 'not sweet', null, 'pairs with any coffee', '/images/butter-croissant.jpg', 5, 5),
  ('buns-and-pastries', 'chocolate-croissant', 'Chocolate Croissant', 'A flaky croissant with dark chocolate.', 250,
   '{"wheat flour","butter","milk","sugar","yeast","salt","dark chocolate (cocoa, sugar, soy lecithin)"}', '{"wheat","milk","soy"}',
   '{}', 'sweet', null, 'pairs with a latte', '/images/chocolate-croissant.jpg', null, 6),
  ('buns-and-pastries', 'banana-bread', 'Banana Bread', 'A thick, moist slice made with ripe bananas.', 175,
   '{"wheat flour","banana","egg","butter","sugar","walnuts"}', '{"wheat","egg","milk","walnuts"}',
   '{}', 'sweet', null, 'filling; contains nuts', '/images/banana-bread.jpg', null, 7)
) as item (
  category, slug, name, description, price_cents, ingredients, allergens,
  temperatures, sweetness, caffeine, assistant_notes, image_path, featured_rank, sort_order
)
join public.categories on categories.slug = item.category
on conflict (slug) do nothing;

insert into public.opening_hours (weekday, opens_at, closes_at)
select weekday, '07:00', '20:00' from generate_series(1, 7) as weekday
on conflict (weekday) do nothing;

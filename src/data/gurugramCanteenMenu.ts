// Official GURUGRAM MENU AY 2026-27 (Cycle Weeks 1 - 5)
// Data directly transcribed from official campus catering schedule (Page 87)

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

export interface LunchMealDetails {
  saladRaita: string;
  vegetable: string;
  rice: string;
  dal: string;
  chapati: string;
  dessert: string;
}

export interface DayMenuSchedule {
  day: DayOfWeek;
  morningSnack: string;
  lunch: LunchMealDetails;
  eveningSnack: string;
  eveningBeverage: string;
}

export interface WeekMenuSchedule {
  week: number;
  label: string;
  days: Record<DayOfWeek, DayMenuSchedule>;
}

export const GURUGRAM_MENU_WEEKS: WeekMenuSchedule[] = [
  // WEEK 1
  {
    week: 1,
    label: 'Cycle Week 1',
    days: {
      Monday: {
        day: 'Monday',
        morningSnack: 'Carrot & Onion Uttapam with Coconut Chutney',
        lunch: {
          saladRaita: 'Boondi Raita',
          vegetable: 'Mutter Mushroom',
          rice: 'Steamed Rice',
          dal: 'Dal Fry',
          chapati: 'Chapati',
          dessert: 'Vanilla Icecream',
        },
        eveningSnack: 'Rawa Idli',
        eveningBeverage: 'Sweet Lassi',
      },
      Tuesday: {
        day: 'Tuesday',
        morningSnack: 'Vegetable Cheese Sandwich in Brown Bread',
        lunch: {
          saladRaita: 'Mix Veg Raita',
          vegetable: 'Banarasi Aloo',
          rice: 'Jeera Rice',
          dal: 'Dal Makhani',
          chapati: 'Jeera Puri',
          dessert: 'Fruit Custard',
        },
        eveningSnack: 'Aloo Paratha with White Butter',
        eveningBeverage: 'Fresh Chickoo Milkshake',
      },
      Wednesday: {
        day: 'Wednesday',
        morningSnack: 'Stuffed Vegetable Paratha',
        lunch: {
          saladRaita: 'Three Beans Salad',
          vegetable: 'Paneer Mix',
          rice: 'Vegetable Pulao',
          dal: 'Panchmel Dal',
          chapati: 'Chapati',
          dessert: 'Seviyan Kheer',
        },
        eveningSnack: 'Uttapam',
        eveningBeverage: 'Badam Elaichi Milkshake',
      },
      Thursday: {
        day: 'Thursday',
        morningSnack: 'Vada Pav',
        lunch: {
          saladRaita: 'Corn Capsicum Salad',
          vegetable: 'Mix Veg. Hariyali',
          rice: 'Steamed Rice',
          dal: 'Chole',
          chapati: 'Bhatura',
          dessert: 'Gajar/Doodhi Halwa',
        },
        eveningSnack: 'Sago Cutlets',
        eveningBeverage: 'Banana Milkshake',
      },
      Friday: {
        day: 'Friday',
        morningSnack: 'Moong Dal Chilla',
        lunch: {
          saladRaita: 'Bean Sprout Salad',
          vegetable: 'Mutter Paneer',
          rice: 'Steamed Rice',
          dal: 'Moong Dal Tadka',
          chapati: 'Chapati',
          dessert: 'Jelly Custard',
        },
        eveningSnack: 'Veg Hakka Noodles',
        eveningBeverage: 'Apple Smoothie',
      },
    },
  },

  // WEEK 2
  {
    week: 2,
    label: 'Cycle Week 2',
    days: {
      Monday: {
        day: 'Monday',
        morningSnack: 'Veg Daliya Khichdi',
        lunch: {
          saladRaita: 'Peanut Chaat',
          vegetable: 'Paneer Makhanwala',
          rice: 'Pudina Rice',
          dal: 'Dal Lasooni',
          chapati: 'Chapati',
          dessert: 'Sev Boondi',
        },
        eveningSnack: 'Aloo Bonda',
        eveningBeverage: 'Buttermilk',
      },
      Tuesday: {
        day: 'Tuesday',
        morningSnack: 'Puri Bhaji',
        lunch: {
          saladRaita: 'Cucumber & Onion Salad',
          vegetable: 'Mix.Vegetable Gravy',
          rice: 'Jeera Rice',
          dal: 'Rajma Masala',
          chapati: 'Chapati',
          dessert: 'Strawberry Ice-Cream',
        },
        eveningSnack: 'Atta Vegetable stuffed Franky',
        eveningBeverage: 'Fresh apple milkshake',
      },
      Wednesday: {
        day: 'Wednesday',
        morningSnack: 'Paneer Dosa with Mint & Coconut Chutney',
        lunch: {
          saladRaita: 'Green Salad',
          vegetable: 'Mixed Veg',
          rice: 'Steamed Rice',
          dal: 'Dal Panchmela',
          chapati: 'Chapati',
          dessert: 'Besan Halwa',
        },
        eveningSnack: 'Macaroni Pasta in White Sauce',
        eveningBeverage: 'Banana Smoothie',
      },
      Thursday: {
        day: 'Thursday',
        morningSnack: 'Medu Vada with Coconut & Peanut Chutney',
        lunch: {
          saladRaita: 'Kimchi Salad',
          vegetable: 'Vegetable Dumplings In Chili Garlic Sauce',
          rice: 'Five Fortune Rice',
          dal: 'NA',
          chapati: 'Singapore Noodles',
          dessert: 'Chocolate Pudding',
        },
        eveningSnack: 'Mix Paratha',
        eveningBeverage: 'Nimbu Paani',
      },
      Friday: {
        day: 'Friday',
        morningSnack: 'Rava Idli with Sambar',
        lunch: {
          saladRaita: 'Stick Salad',
          vegetable: 'Vegetable Jalfrezi',
          rice: 'Jeera Rice',
          dal: 'Dal Maharani',
          chapati: 'Chapati',
          dessert: 'Doodh Barfi',
        },
        eveningSnack: 'Masala Dosa',
        eveningBeverage: 'Lassi',
      },
    },
  },

  // WEEK 3
  {
    week: 3,
    label: 'Cycle Week 3',
    days: {
      Monday: {
        day: 'Monday',
        morningSnack: 'Sada Dosa with Sambhar',
        lunch: {
          saladRaita: 'Fruit Chaat',
          vegetable: 'Mix Veg',
          rice: 'Steamed Rice',
          dal: 'Pakoda Kadhi',
          chapati: 'Chapati',
          dessert: 'Shahi Tukda',
        },
        eveningSnack: 'Aloo Tikki',
        eveningBeverage: 'Sweet Lassi',
      },
      Tuesday: {
        day: 'Tuesday',
        morningSnack: 'Stuffed Vegetable Paratha',
        lunch: {
          saladRaita: 'Boondi Raita',
          vegetable: 'Pav Bhaji',
          rice: 'Veg Biryani',
          dal: 'NA',
          chapati: 'Pav',
          dessert: 'Phirni',
        },
        eveningSnack: 'Mix Vegetable Pakodas',
        eveningBeverage: 'Buttermilk',
      },
      Wednesday: {
        day: 'Wednesday',
        morningSnack: 'Coleslaw Sandwich in Brown Bread',
        lunch: {
          saladRaita: 'Tandoori Salad',
          vegetable: 'Channa Masala',
          rice: 'Veg Pulao',
          dal: 'Dal Panchmela',
          chapati: 'Missi Roti',
          dessert: 'Jelly Custard',
        },
        eveningSnack: 'Paneer Roll',
        eveningBeverage: 'Badam Elaichi Milkshake',
      },
      Thursday: {
        day: 'Thursday',
        morningSnack: 'Tomato Uttapam with Coconut Chutney',
        lunch: {
          saladRaita: 'Corn Capsicum Salad',
          vegetable: 'Mix Veg. Hariyali',
          rice: 'Steamed Rice',
          dal: 'Chole',
          chapati: 'Bhatura',
          dessert: 'Gajar/Doodhi Halwa',
        },
        eveningSnack: 'Sesame Toast',
        eveningBeverage: 'Banana Shake',
      },
      Friday: {
        day: 'Friday',
        morningSnack: 'Oats & Spinach Chilla',
        lunch: {
          saladRaita: 'Tossed Salad',
          vegetable: 'Paneer Masala',
          rice: 'Steamed Rice',
          dal: 'Hare Moong Ki Dal',
          chapati: 'Chapati',
          dessert: 'Moong Dal Halwa',
        },
        eveningSnack: 'Mini Uttapam',
        eveningBeverage: 'Apple Smoothie',
      },
    },
  },

  // WEEK 4
  {
    week: 4,
    label: 'Cycle Week 4',
    days: {
      Monday: {
        day: 'Monday',
        morningSnack: 'Aloo Paratha',
        lunch: {
          saladRaita: 'Green Salad',
          vegetable: 'Aloo Baingan Masala',
          rice: 'Ghee Rice',
          dal: 'Tadkewali Dal',
          chapati: 'Chapati',
          dessert: 'Shahi Tukda',
        },
        eveningSnack: 'Paneer Dosa',
        eveningBeverage: 'Banana Smoothie',
      },
      Tuesday: {
        day: 'Tuesday',
        morningSnack: 'Masala Dosa with Chutney',
        lunch: {
          saladRaita: 'Mix Green Salad',
          vegetable: 'Mix Veg Korma',
          rice: 'Jeera & Peas Pulao',
          dal: 'Dal Makhani',
          chapati: 'Chapati',
          dessert: 'Fruit & Jelly Custard',
        },
        eveningSnack: 'Brown Bread',
        eveningBeverage: 'Badam Elaichi Milkshake',
      },
      Wednesday: {
        day: 'Wednesday',
        morningSnack: 'Suji Macroni in Red Sauce',
        lunch: {
          saladRaita: 'Stick Salad',
          vegetable: 'Vegetable Gassi',
          rice: 'Tomato Rice',
          dal: 'Sambar',
          chapati: 'Chapati',
          dessert: 'Seviyan',
        },
        eveningSnack: 'Tomato Uttapam',
        eveningBeverage: 'Buttermilk',
      },
      Thursday: {
        day: 'Thursday',
        morningSnack: 'Rice Idli with Coconut Chutney',
        lunch: {
          saladRaita: 'Sweet & Sour Soup',
          vegetable: 'Vegetable Manchurian In Chilli Garlic Sauce',
          rice: 'Five Fortune Rice',
          dal: 'NA',
          chapati: 'Singapore Noodles',
          dessert: 'Chocolate Pudding',
        },
        eveningSnack: 'Veg Omelette',
        eveningBeverage: 'Nimbu Paani',
      },
      Friday: {
        day: 'Friday',
        morningSnack: 'Paneer Roll',
        lunch: {
          saladRaita: 'Tangy Corn Chaat',
          vegetable: 'Aloo Tamatar Rassa',
          rice: 'Jeera Rice',
          dal: 'Shahi Rajma Curry',
          chapati: 'Chapati',
          dessert: 'Rabdi',
        },
        eveningSnack: 'Grilled Sandwich',
        eveningBeverage: 'Apple Milkshake',
      },
    },
  },

  // WEEK 5
  {
    week: 5,
    label: 'Cycle Week 5',
    days: {
      Monday: {
        day: 'Monday',
        morningSnack: 'Besan Vegetable Chilla',
        lunch: {
          saladRaita: 'Assorted Sprout Salad',
          vegetable: 'Mutter Paneer',
          rice: 'Jeera Rice',
          dal: 'Dal Fry',
          chapati: 'Chapati',
          dessert: 'Mini Jalebi',
        },
        eveningSnack: 'Atta Vegetable stuffed Franky',
        eveningBeverage: 'Sweet Lassi',
      },
      Tuesday: {
        day: 'Tuesday',
        morningSnack: 'Bread Roll',
        lunch: {
          saladRaita: 'Mint Raita',
          vegetable: 'Pav Bhaji',
          rice: 'Veg Biryani',
          dal: 'NA',
          chapati: 'Pav',
          dessert: 'Rice Kheer',
        },
        eveningSnack: 'Veg Fried Rice',
        eveningBeverage: 'Fresh Chickoo Milkshake',
      },
      Wednesday: {
        day: 'Wednesday',
        morningSnack: 'Spinach Puri with Potato Curry',
        lunch: {
          saladRaita: 'Boondi Raita',
          vegetable: 'Aloo Tamatar Rassa',
          rice: 'Veg Tehri',
          dal: 'NA',
          chapati: 'Chapati',
          dessert: 'Doodh Ki Barfi',
        },
        eveningSnack: 'Toast Butter/Jam',
        eveningBeverage: 'Badam Elaichi Milkshake',
      },
      Thursday: {
        day: 'Thursday',
        morningSnack: 'Corn & Capsicum Mayo Sandwich',
        lunch: {
          saladRaita: 'Tossed Salad',
          vegetable: 'Kofta Curry',
          rice: 'Steamed Rice',
          dal: 'Arhar Dal',
          chapati: 'Chapati',
          dessert: 'Moong Dal Halwa',
        },
        eveningSnack: 'Veg Sandwich',
        eveningBeverage: 'Banana Milkshake',
      },
      Friday: {
        day: 'Friday',
        morningSnack: 'Vegetable Cutlets',
        lunch: {
          saladRaita: 'Green Salad',
          vegetable: 'Navratan Korma',
          rice: 'Peas Pulao',
          dal: 'Dal Hara Pyaaz',
          chapati: 'Chapati',
          dessert: 'Doodhi Ka Halwa',
        },
        eveningSnack: 'Bhel Puri',
        eveningBeverage: 'Apple Smoothie',
      },
    },
  },
];

// Helper to determine the current academic week (1-5 cycle) and weekday (dynamically updates every day)
export const getActiveMenuDateInfo = (targetDate: Date = new Date()): { week: number; day: DayOfWeek; isWeekend: boolean; dateStr: string } => {
  const now = targetDate;
  const dayIndex = now.getDay(); // 0 is Sun, 1 is Mon, 6 is Sat

  let day: DayOfWeek = 'Monday';
  let isWeekend = false;

  if (dayIndex === 1) day = 'Monday';
  else if (dayIndex === 2) day = 'Tuesday';
  else if (dayIndex === 3) day = 'Wednesday';
  else if (dayIndex === 4) day = 'Thursday';
  else if (dayIndex === 5) day = 'Friday';
  else {
    isWeekend = true;
    day = 'Monday'; // default to Monday for preview on weekends
  }

  // Calculate academic week cycle based on current week number modulo 5
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const diffDays = Math.floor((now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
  const weekNumber = Math.ceil((diffDays + startOfYear.getDay() + 1) / 7);
  const cycleWeek = ((weekNumber - 1) % 5) + 1;

  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');

  return {
    week: cycleWeek,
    day,
    isWeekend,
    dateStr: `${yyyy}-${mm}-${dd}`,
  };
};

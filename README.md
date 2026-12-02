# FinTrack Student

Створи вебзастосунок "FinTrack Student" — трекер особистих фінансів для студентів коледжу.

Цільова аудиторія: студенти 16–22 років, які хочуть бачити, куди йдуть гроші зі стипендії та від батьків.

Екрани:

1. Dashboard — картки з сумарним балансом, доходами та витратами за місяць, а також стовпчастий графік витрат за категоріями.

2. Сторінка "Транзакції" — таблиця/список доходів і витрат (сума, категорія, дата, опис).

3. Форма додавання нової транзакції з полями: сума, тип (дохід/витрата), категорія, дата, опис.

Сутність даних: Transaction (id, amount, type, category, date, description).

Поки використовуй тестові (mock) дані.

Дизайн: сучасний мінімалістичний, темна тема за замовчуванням, інтерфейс українською мовою.

Стек: React + TypeScript + Tailwind CSS.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b937e3e8-0e8e-42c2-9e63-f58f0d6fde2d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

const fs = require('fs');
const path = require('path');

class User {
    constructor({ id, name, login, password, email = null, address = null }) {
        this.id = id;
        this.name = name;
        this.login = login;
        this._password = password; 
        this.email = email;
        this.address = address;
    }

    get password() {
        return this._password;
    }

    set password(pw) {
        this._password = pw;
    }

    toString() {
        return `User { id: ${this.id}, name: ${this.name}, login: ${this.login}, email: ${this.email}, address: ${this.address} }`;
    }

    static sortByName(users) {
        return users.sort((a, b) => a.name.localeCompare(b.name));
    }
}

class DataRepository {
    constructor(filePath) {
        this.filePath = filePath;
        this.items = this._load() || [];
    }

    _load() {
        try {
            if (!fs.existsSync(this.filePath)) return [];
            const data = fs.readFileSync(this.filePath, 'utf8');
            return JSON.parse(data).map(obj => new User(obj));
        } catch (e) {
            console.error('Error loading file:', e);
            return [];
        }
    }

    _save() {
        fs.writeFileSync(this.filePath, JSON.stringify(this.items, null, 2), 'utf8');
    }

    getAll() {
        return this.items;
    }

    getById(id) {
        return this.items.find(u => u.id === id) || null;
    }

    add(item) {
        this.items.push(item);
        this._save();
    }

    update(item) {
        const index = this.items.findIndex(u => u.id === item.id);
        if (index !== -1) {
            this.items[index] = item;
            this._save();
        }
    }

    delete(item) {
        this.items = this.items.filter(u => u.id !== item.id);
        this._save();
    }
}

class UserRepository extends DataRepository {
    constructor(filePath) {
        super(filePath);
    }

    getByLogin(login) {
        return this.items.find(u => u.login === login) || null;
    }
}

class AuthService {
    constructor(filePath = 'current_user.json') {
        this.filePath = filePath;
        this._currentUser = null;
        this._loadCurrentUser();
    }

    _loadCurrentUser() {
        if (fs.existsSync(this.filePath)) {
            const data = fs.readFileSync(this.filePath, 'utf8');
            const obj = JSON.parse(data);
            this._currentUser = new User(obj);
        }
    }

    _saveCurrentUser() {
        if (this._currentUser) {
            fs.writeFileSync(this.filePath, JSON.stringify(this._currentUser, null, 2), 'utf8');
        } else {
            if (fs.existsSync(this.filePath)) fs.unlinkSync(this.filePath);
        }
    }

    signIn(user) {
        this._currentUser = user;
        this._saveCurrentUser();
        console.log(`User ${user.login} signed in.`);
    }

    signOut() {
        console.log(`User ${this._currentUser?.login} signed out.`);
        this._currentUser = null;
        this._saveCurrentUser();
    }

    isAuthorized() {
        return this._currentUser !== null;
    }

    currentUser() {
        return this._currentUser;
    }
}

function demo() {
    const userRepo = new UserRepository('users.json');
    const auth = new AuthService();

    // Создаем пользователей
    const user1 = new User({id:1, name:'Alice', login:'alice', password:'123'});
    const user2 = new User({id:2, name:'Bob', login:'bob', password:'456'});

    // Добавляем в репозиторий
    userRepo.add(user1);
    userRepo.add(user2);

    console.log("\nAll users sorted by name:");
    User.sortByName(userRepo.getAll()).forEach(u => console.log(u.toString()));

    // Авторизация
    const loginUser = userRepo.getByLogin('bob');
    auth.signIn(loginUser);
    console.log("Current user:", auth.currentUser().toString());

    // Изменение данных пользователя
    loginUser.name = "Bobby";
    userRepo.update(loginUser);

    console.log("\nAfter name change:");
    User.sortByName(userRepo.getAll()).forEach(u => console.log(u.toString()));

    // Выход и автоматическая авторизация при повторном запуске
    auth.signOut();

    const auth2 = new AuthService(); // загрузка текущего пользователя из файла
    console.log("Auto-authorization current user:", auth2.currentUser()?.toString());
}

demo();
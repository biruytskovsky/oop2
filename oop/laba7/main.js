class LifeStyle {
    static PerRequest = 'PerRequest';
    static Scoped = 'Scoped';
    static Singleton = 'Singleton';
}

class Scope {
    constructor() {
        this.instances = new Map();
    }
}

class DIContainer {
    constructor() {
        this.registry = new Map(); // interface -> { classType, lifestyle, params, factory }
        this.singletonInstances = new Map();
    }

    // Регистрация класса или фабрики
    register(interfaceType, classTypeOrFactory, lifestyle = LifeStyle.PerRequest, params = []) {
        const isFactory = typeof classTypeOrFactory === 'function' && classTypeOrFactory.prototype === undefined;
        this.registry.set(interfaceType, {
            target: classTypeOrFactory,
            lifestyle,
            params,
            isFactory
        });
    }

    // Получение экземпляра
    getInstance(interfaceType, scope = null) {
        if (!this.registry.has(interfaceType)) {
            throw new Error(`Interface ${interfaceType.name} not registered`);
        }

        const reg = this.registry.get(interfaceType);

        // Singleton
        if (reg.lifestyle === LifeStyle.Singleton) {
            if (!this.singletonInstances.has(interfaceType)) {
                const instance = this._createInstance(reg, scope);
                this.singletonInstances.set(interfaceType, instance);
            }
            return this.singletonInstances.get(interfaceType);
        }

        // Scoped
        if (reg.lifestyle === LifeStyle.Scoped) {
            if (!scope) throw new Error('Scoped lifestyle requires scope object');
            if (!scope.instances.has(interfaceType)) {
                const instance = this._createInstance(reg, scope);
                scope.instances.set(interfaceType, instance);
            }
            return scope.instances.get(interfaceType);
        }

        // PerRequest
        return this._createInstance(reg, scope);
    }

    // Создание экземпляра с внедрением зависимостей
    _createInstance(reg, scope) {
        if (reg.isFactory) {
            return reg.target(); // вызов фабрики
        } else {
            // Внедрение зависимостей через параметры конструктора
            const resolvedParams = reg.params.map(param => {
                if (typeof param === 'function') {
                    // предполагаем, что передан интерфейс для внедрения
                    return this.getInstance(param, scope);
                }
                return param; // обычный параметр
            });
            return new reg.target(...resolvedParams);
        }
    }
}

// Интерфейсы
class Interface1 {}
class Interface2 {}
class Interface3 {}

// Реализации Interface1
class Class1Debug extends Interface1 {
    constructor() { super(); }
    run() { console.log('Class1Debug running'); }
}
class Class1Release extends Interface1 {
    constructor() { super(); }
    run() { console.log('Class1Release running'); }
}

// Реализации Interface2
class Class2Debug extends Interface2 {
    constructor() { super(); }
    run() { console.log('Class2Debug running'); }
}
class Class2Release extends Interface2 {
    constructor() { super(); }
    run() { console.log('Class2Release running'); }
}

// Реализации Interface3
class Class3Debug extends Interface3 {
    constructor(i1, i2) { super(); this.i1 = i1; this.i2 = i2; }
    run() { console.log('Class3Debug running'); this.i1.run(); this.i2.run(); }
}
class Class3Release extends Interface3 {
    constructor(i1, i2) { super(); this.i1 = i1; this.i2 = i2; }
    run() { console.log('Class3Release running'); this.i1.run(); this.i2.run(); }
}

function config1(container) {
    container.register(Interface1, Class1Debug, LifeStyle.Singleton);
    container.register(Interface2, Class2Debug, LifeStyle.PerRequest);
    container.register(Interface3, Class3Debug, LifeStyle.Scoped, [Interface1, Interface2]);
}

function config2(container) {
    container.register(Interface1, Class1Release, LifeStyle.PerRequest);
    container.register(Interface2, Class2Release, LifeStyle.Singleton);
    container.register(Interface3, Class3Release, LifeStyle.Scoped, [Interface1, Interface2]);
}


function demo() {
    const container = new DIContainer();

    console.log("=== Configuration 1 ===");
    config1(container);
    const scope1 = new Scope();
    const i3_1 = container.getInstance(Interface3, scope1);
    i3_1.run();
    const i3_2 = container.getInstance(Interface3, scope1); // Scoped: тот же экземпляр
    console.log("i3_1 === i3_2:", i3_1 === i3_2);

    console.log("\n=== Configuration 2 ===");
    const container2 = new DIContainer();
    config2(container2);
    const scope2 = new Scope();
    const i3_3 = container2.getInstance(Interface3, scope2);
    i3_3.run();
    const i3_4 = container2.getInstance(Interface3, scope2);
    console.log("i3_3 === i3_4:", i3_3 === i3_4);

    // Проверка PerRequest и Singleton
    const i1a = container2.getInstance(Interface1);
    const i1b = container2.getInstance(Interface1);
    console.log("PerRequest i1a === i1b:", i1a === i1b);

    const i2a = container2.getInstance(Interface2);
    const i2b = container2.getInstance(Interface2);
    console.log("Singleton i2a === i2b:", i2a === i2b);
}

demo();
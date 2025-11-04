/**
 * @interface PropertyChangedListenerProtocol
 * @method onPropertyChanged(obj, propertyName)no
 */

/**
 * @interface PropertyChangingListenerProtocol
 * @method onPropertyChanging(obj, propertyName, oldValue, newValue) -> boolean
 */

class Observable {
    constructor(initialData = {}) {
        this._data = {};
        this._changedListeners = [];
        this._changingListeners = [];

        
        for (const key of Object.keys(initialData)) {
            this._defineProperty(key, initialData[key]);
        }
    }

   
    // Управление слушателями
    
    addPropertyChangedListener(listener) {
        this._changedListeners.push(listener);
    }

    removePropertyChangedListener(listener) {
        this._changedListeners = this._changedListeners.filter(l => l !== listener);
    }

    addPropertyChangingListener(listener) {
        this._changingListeners.push(listener);
    }

    removePropertyChangingListener(listener) {
        this._changingListeners = this._changingListeners.filter(l => l !== listener);
    }

   
    _defineProperty(propName, initialValue) {
        this._data[propName] = initialValue;

        Object.defineProperty(this, propName, {
            get: () => this._data[propName],
            set: (newValue) => {
                const oldValue = this._data[propName];

                // Валидация: вызываем всех слушателей onPropertyChanging
                for (const listener of this._changingListeners) {
                    const allowed = listener.onPropertyChanging(this, propName, oldValue, newValue);
                    if (!allowed) {
                        console.log(`Change of "${propName}" from "${oldValue}" to "${newValue}" rejected by validator.`);
                        return; 
                    }
                }

                
                this._data[propName] = newValue;

                
                for (const listener of this._changedListeners) {
                    listener.onPropertyChanged(this, propName);
                }
            }
        });
    }
}

// Слушатель изменений
class LoggerChangedListener {
    onPropertyChanged(obj, propertyName) {
        console.log(`[CHANGED] Property "${propertyName}" changed to: ${obj[propertyName]}`);
    }
}

// Валидатор изменений
class NonEmptyStringValidator {
    onPropertyChanging(obj, propertyName, oldValue, newValue) {
        if (typeof newValue === 'string' && newValue.trim() === '') {
            return false; 
        }
        return true;
    }
}

class PositiveNumberValidator {
    onPropertyChanging(obj, propertyName, oldValue, newValue) {
        if (typeof newValue === 'number' && newValue < 0) {
            return false; 
        }
        return true;
    }
}

function demo() {
    const person = new Observable({ name: "Alice", age: 30 });

    // Добавляем слушателей изменений
    person.addPropertyChangedListener(new LoggerChangedListener());

    // Добавляем валидаторы
    person.addPropertyChangingListener(new NonEmptyStringValidator());
    person.addPropertyChangingListener(new PositiveNumberValidator());

    // Изменяем свойства
    console.log("\n-- Valid changes --");
    person.name = "Bob";       
    person.age = 35;           

    console.log("\n-- Invalid changes --");
    person.name = "David";          
    person.age = -23;           
}

demo();
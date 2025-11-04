
const WIDTH = 1024;
const HEIGHT = 750;


class Point2d {
  constructor(x, y) {
    this.x = x; 
    this.y = y;
  }

  get x() {
    return this._x;
  }

  
  set x(value) {
    if (value < 0 || value > WIDTH) {
      throw new Error(`x должно быть в пределах 0..${WIDTH}`);
    }
    this._x = value;
  }

  get y() {
    return this._y;
  }

  
  set y(value) {
    if (value < 0 || value > HEIGHT) {
      throw new Error(`y должно быть в пределах 0..${HEIGHT}`);
    }
    this._y = value;
  }

  equals(other) {
    return this.x === other.x && this.y === other.y;
  }

  
  toString() {
    return `Point2d(${this.x}, ${this.y})`;
  }
}


class Vector2d {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }

  
  static fromPoints(p1, p2) {
    return new Vector2d(p2.x - p1.x, p2.y - p1.y);
  }

  
  get(index) {
    if (index === 0) return this.x;
    if (index === 1) return this.y;
    throw new Error("Индекс вне диапазона");
  }

  
  set(index, value) {
    if (index === 0) this.x = value;
    else if (index === 1) this.y = value;
    else throw new Error("Индекс вне диапазона");
  }

  equals(other) {
    return this.x === other.x && this.y === other.y;
  }

  
  toString() {
    return `Vector2d(${this.x}, ${this.y})`;
  }


  abs() {
    return Math.sqrt(this.x ** 2 + this.y ** 2);
  }


  add(v) {
    return new Vector2d(this.x + v.x, this.y + v.y);
  }

  sub(v) {
    return new Vector2d(this.x - v.x, this.y - v.y);
  }

  mul(n) {
    return new Vector2d(this.x * n, this.y * n);
  }

  div(n) {
    return new Vector2d(this.x / n, this.y / n);
  }


  dot(v) {
    return this.x * v.x + this.y * v.y;
  }

  static dotProduct(v1, v2) {
    return v1.x * v2.x + v1.y * v2.y;
  }


  cross(v) {
    return new Vector2d(this.x * v.y - this.y * v.x, 0);
  }

  static crossProduct(v1, v2) {
    return new Vector2d(v1.x * v2.y - v1.y * v2.x, 0);
  }


  mixed(v2, v3) {
    return this.dot(Vector2d.crossProduct(v2, v3));
  }

  static mixedProduct(v1, v2, v3) {
    return v1.dot(Vector2d.crossProduct(v2, v3));
  }
}




const p1 = new Point2d(50, 100);
const p2 = new Point2d(800, 600);
console.log(p1.toString());
console.log(p2.toString());
console.log("p1 == p2?", p1.equals(p2));


console.log("p1.x =", p1.x);

const v1 = new Vector2d(3, 4);
const v2 = Vector2d.fromPoints(p1, p2);
console.log(v1.toString());
console.log(v2.toString());
console.log("Длина v1:", v1.abs());


console.log("v1 + v2 =", v1.add(v2).toString());
console.log("v2 - v1 =", v2.sub(v1).toString());
console.log("v1 * 2 =", v1.mul(2).toString());
console.log("v2 / 2 =", v2.div(2).toString());


console.log("v1[0] =", v1.get(0));
v1.set(0, 5);
console.log("v1 после set(0, 5):", v1.toString());
v1.set(0, 3);


console.log("v1 · v2 =", v1.dot(v2));
console.log("Vector2d.dotProduct(v1, v2) =", Vector2d.dotProduct(v1, v2));


console.log("v1 × v2 =", v1.cross(v2).toString());
console.log("Vector2d.crossProduct(v1, v2) =", Vector2d.crossProduct(v1, v2).toString());

const v3 = new Vector2d(2, 5);
console.log("v1.mixed(v2, v3) =", v1.mixed(v2, v3));
console.log("Vector2d.mixedProduct(v1, v2, v3) =", Vector2d.mixedProduct(v1, v2, v3));
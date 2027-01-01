struct Point { var x = 1 }

let a = Point()
var b = a
b.x = 5
print(a.x, b.x)

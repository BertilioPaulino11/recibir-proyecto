using System;
class Persona
{
private string nombre;
private int edad;
public Persona(string nombrePersona, int edadPersona)
{
nombre = nombrePersona;
edad = edadPersona;
}
}
static void Main(string[] args)
{
Persona persona = new Persona("nombre: berrillo edad:", 45);
Console.WriteLine(persona.nombre + " " + persona.edad);
}
class Comida
{
private string nombre;
private int fechaCaducidad;
public Comida(string nombreComida, int caducidad)
{
nombre = nombreComida;
fechaCaducidad = caducidad;
}
static void Main(string[] args)
{
Comida comida = new Comida("nombre de comida: bizcocho(bicocho) fecha de
caducidad:", 09);
Console.WriteLine(comida.nombre + " " + comida.fechaCaducidad);
}
}
using System;
class definicion{
static void Main(){
Console.WriteLine("Un constructor es un método especial que se ejecuta automáticamente
al crear un objeto, inicializando sus atributos. No tiene tipo de retorno y suele tener el mismo

nombre que la clase. Se distingue por su invocación automática, su función de inicialización
y por no poder ser llamado como un método común.");
}
}
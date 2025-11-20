using System;

class Animal
{
    public string nombre;

    public Animal(string nombre)
    {
        this.nombre = nombre;
    }

    public void HacerSonido()
    {
        Console.WriteLine("El animal hace un sonido");
    }
}

class Perro : Animal
{
    public Perro(string nombre) : base(nombre)
    {
    }

    public new void HacerSonido()
    {
        Console.WriteLine("El perro ladra");
    }
}

class Gato : Animal
{
    public Gato(string nombre) : base(nombre)
    {
    }

    public new void HacerSonido()
    {
        Console.WriteLine("El gato maulla");
    }
}

class Ruidos
{
    static void Main()
    {
        Perro miPerro = new Perro("Firulais");
        Console.Write(miPerro.nombre + ": ");
        miPerro.HacerSonido();

        Gato miGato = new Gato("Michi");
        Console.Write(miGato.nombre + ": ");
        miGato.HacerSonido();
    }
}

using System;
using System.IO;
using System.Xml.Serialization;

static class DeserializationBad
{
    // [show]
    static object? LoadSession(Stream data, string typeName)
    {
        var type = Type.GetType(typeName)!; // the sender picks the type to create
        return new XmlSerializer(type).Deserialize(data);
    }
    // [/show]
}

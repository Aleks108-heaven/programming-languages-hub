using System.Data.Common;

static class SqlInjectionGood
{
    // [show]
    static DbDataReader FindUser(DbConnection db, string name)
    {
        var query = db.CreateCommand();
        query.CommandText = "SELECT id, name FROM users WHERE name = @name";
        var parameter = query.CreateParameter();
        parameter.ParameterName = "@name";
        parameter.Value = name;
        query.Parameters.Add(parameter);
        return query.ExecuteReader();
    }
    // [/show]
}

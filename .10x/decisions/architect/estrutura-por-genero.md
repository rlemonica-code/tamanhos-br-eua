# Architect — estrutura-por-genero
- Componentes: Home, Section(gênero), Category(peça) com Converter, Finder, HowTo, Table.
- Modelo de dados: {id,name,desc,sys[],rows[{v:{sistema:valor},det,range}],find,how,variants?}
- Falhas: medida fora da tabela → mensagem com próximo passo; hash inválido → volta ao início.
